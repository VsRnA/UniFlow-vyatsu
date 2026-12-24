import { createHmac } from 'node:crypto';
import nats from '#infrastructure/nats.js';
import signIntegrationAssertion from '#infrastructure/signIntegrationAssertion.js';
import createClaimCodeVerifier from '#lib/claimCodeVerifier.js';
import backendInternalRequest from '#lib/backendInternalRequest.js';
import config from '#config';
import { rImports } from '#repositories';
import { conflict, invalidRequest, unavailable } from '#lib/errors.js';

const CLIENT_ID = 'vyatsu';

export default async ({ dataset, sourceVersion, scope, records, idempotencyKey, requestId }) => {
  const requestHash = createHmac('sha256', config.INTEGRATION_API_TOKEN)
    .update(JSON.stringify({ dataset, sourceVersion, scope, records }))
    .digest('hex');
  let importRun = await rImports.findByIdempotencyKey({
    clientId: CLIENT_ID,
    dataset,
    idempotencyKey,
  });

  if (importRun && importRun.requestHash !== requestHash) {
    throw conflict('Ключ идемпотентности уже использован для другого набора данных');
  }
  if (importRun?.status === 'completed') return serializeImport(importRun);
  if (importRun?.status === 'processing') {
    throw conflict('Загрузка с этим ключом уже выполняется');
  }

  if (!importRun) {
    try {
      importRun = await rImports.create({
        clientId: CLIENT_ID,
        dataset,
        idempotencyKey,
        requestHash,
        sourceVersion,
        status: 'processing',
        receivedCount: records.length,
        acceptedCount: 0,
        rejectedCount: 0,
      });
    } catch (error) {
      if (error.name !== 'SequelizeUniqueConstraintError') throw error;
      importRun = await rImports.findByIdempotencyKey({
        clientId: CLIENT_ID,
        dataset,
        idempotencyKey,
      });
      if (!importRun || importRun.requestHash !== requestHash) {
        throw conflict('Ключ идемпотентности уже использован');
      }
      if (importRun.status === 'completed') return serializeImport(importRun);
      throw conflict('Загрузка с этим ключом уже выполняется');
    }
  } else {
    const claimed = await rImports.claimRetry(importRun.id);
    if (!claimed) throw conflict('Загрузка с этим ключом уже выполняется');
  }

  try {
    const universityPayload = {
      sourceId: CLIENT_ID,
      dataset,
      sourceVersion,
      ...(dataset === 'schedule' ? { scope } : {}),
      records: records.map((record) => ({
        ...stripClaimCode(record),
        ...(dataset === 'schedule' ? { groupExternalId: scope.groupExternalId } : {}),
      })),
    };
    const result = await nats.request('university.catalog.v1.importBatch', {
      payload: universityPayload,
      context: {
        requestId,
        integrationAssertion: signIntegrationAssertion({
          clientId: CLIENT_ID,
          scope: 'university:catalog:import',
          requestId,
        }),
      },
    });
    const items = result.items || [];
    if (dataset === 'teaching-assignments') {
      await synchronizeCourses({ records, items, requestId });
    }
    if (dataset === 'schedule') {
      await replaceAcademicSchedule({
        items,
        requestId,
        groupCode: result.groupCode,
        scope,
        records,
      });
    }
    if (dataset === 'people') {
      await synchronizeClaims({
        records,
        items,
        sourceVersion,
        requestId,
      });
    }
    if (dataset === 'groups') {
      await synchronizeBackendGroups({
        records,
        sourceVersion,
        requestId,
        identityEligibility: result.identityEligibility || [],
      });
    }
    if (dataset === 'academic-periods' && result.identityEligibility?.length) {
      await synchronizeIdentityEligibility({ identityEligibility: result.identityEligibility, requestId });
    }
    if (dataset === 'memberships') {
      await synchronizeBackendMemberships({ records, items, sourceVersion, requestId });
    }

    const rejectedCount = items.filter((item) => item.status === 'rejected').length;
    const resultItems = items.map(({ externalId, status, errorCode, identityEligible }) => ({
      externalId,
      status,
      ...(errorCode ? { errorCode } : {}),
      ...(dataset === 'people' ? {
        identityStatus: getIdentityStatus({
          record: records.find((person) => person.externalPersonId === externalId),
          status,
          identityEligible,
        }),
      } : {}),
    }));
    const publicResult = { items: resultItems };

    await rImports.update({
      id: importRun.id,
      values: {
        status: 'completed',
        acceptedCount: items.length - rejectedCount,
        rejectedCount,
        result: publicResult,
      },
    });
    return serializeImport({
      ...importRun.toJSON(),
      status: 'completed',
      acceptedCount: items.length - rejectedCount,
      rejectedCount,
      result: publicResult,
    });
  } catch (error) {
    await rImports.update({
      id: importRun.id,
      values: {
        status: 'failed',
        result: { errorCode: error.code || 'ERR_UPSTREAM' },
      },
    });
    if (error.code === 'ERR_VALIDATION') {
      throw invalidRequest(error.message || 'Данные импорта не прошли проверку');
    }
    throw unavailable();
  }
};

async function synchronizeClaims({ records, items, sourceVersion, requestId }) {
  const importedItems = new Map(items.map((item) => [item.externalId, item]));
  const claims = records
    .map((person) => {
      const importedItem = importedItems.get(person.externalPersonId);
      const accepted = importedItem?.status === 'accepted';
      const active = accepted && person.status === 'active';
      const claim = {
        externalPersonId: person.externalPersonId,
        email: person.email,
        firstName: person.firstName,
        lastName: person.lastName,
        middleName: person.middleName || null,
        status: active ? 'active' : 'inactive',
        hasActiveMembership: active && importedItem?.identityEligible === true,
      };

      if (!active) {
        claim.verifier = null;
        claim.expiresAt = null;
      } else if (person.claimCode) {
        claim.verifier = createClaimCodeVerifier({
          sourceId: CLIENT_ID,
          email: person.email,
          claimCode: person.claimCode,
        });
        claim.expiresAt = person.claimCodeExpiresAt;
      }
      return claim;
    });
  if (!claims.length) return;

  const backendPayload = { sourceId: CLIENT_ID, sourceVersion, claims };
  const internalPath = '/api/internal/integration/v1/people/claims';
  await backendInternalRequest({
    path: internalPath,
    scope: 'backend:people:claims:import',
    requestId,
    body: backendPayload,
  });
}

async function synchronizeBackendGroups({ records, sourceVersion, requestId, identityEligibility }) {
  const body = {
    sourceId: CLIENT_ID,
    sourceVersion,
    groups: records.map(({ externalId, code, name, status }) => ({
      externalId,
      code,
      name,
      status,
    })),
  };
  await backendInternalRequest({
    path: '/api/internal/integration/v1/groups/import',
    scope: 'backend:groups:import',
    requestId,
    body,
  });
  if (identityEligibility.length) {
    await synchronizeIdentityEligibility({ identityEligibility, requestId });
  }
}

async function synchronizeIdentityEligibility({ identityEligibility, requestId }) {
  await backendInternalRequest({
    path: '/api/internal/integration/v1/people/eligibility',
    scope: 'backend:people:eligibility:sync',
    requestId,
    body: { sourceId: CLIENT_ID, identityEligibility },
  });
}

async function synchronizeBackendMemberships({ records, items, sourceVersion, requestId }) {
  const importedItems = new Map(items.map((item) => [item.externalId, item]));
  const eligibilityEntries = records
    .filter((membership) => importedItems.get(membership.externalId)?.identityEligible !== undefined)
    .map((membership) => [membership.personExternalId, {
      externalPersonId: membership.personExternalId,
      hasActiveMembership: importedItems.get(membership.externalId)?.identityEligible === true,
    }]);
  const identityEligibility = [...new Map(eligibilityEntries).values()];
  const body = {
    sourceId: CLIENT_ID,
    sourceVersion,
    identityEligibility,
    memberships: records.map((membership) => ({
      externalId: membership.externalId,
      personExternalId: membership.personExternalId,
      groupExternalId: membership.groupExternalId,
      role: membership.role,
      status: membership.status,
      validFrom: membership.validFrom,
      validTo: membership.validTo,
    })),
  };
  await backendInternalRequest({
    path: '/api/internal/integration/v1/memberships/import',
    scope: 'backend:memberships:import',
    requestId,
    body,
  });
}

async function resolveTeachers(ids, requestId) {
  const externalIds = [...new Set(ids.filter(Boolean))];
  if (!externalIds.length) return new Map();
  const result = await backendInternalRequest({
    path: '/api/internal/integration/v1/teachers/resolve',
    scope: 'backend:teachers:resolve',
    requestId,
    body: { externalIds },
  });
  const users = new Map(result.items.map((entry) => [entry.externalPersonId, entry.userId]));
  if (externalIds.some((id) => !users.has(id))) {
    throw invalidRequest('Сначала привяжите аккаунты преподавателей через бота и повторите загрузку');
  }
  return users;
}

function academicContext(requestId, scope) {
  return {
    requestId,
    integrationAssertion: signIntegrationAssertion({ clientId: CLIENT_ID, scope, requestId }),
  };
}

async function synchronizeCourses({ records, items, requestId }) {
  const teachers = await resolveTeachers(records.map((record) => record.teacherExternalId), requestId);
  const catalog = new Map(items.map((item) => [item.externalId, item]));
  const courses = records.map((record) => ({
    externalId: record.externalId,
    name: catalog.get(record.externalId).courseName,
    groupCode: catalog.get(record.externalId).groupCode,
    teacherUserId: teachers.get(record.teacherExternalId),
    isActive: record.status === 'active',
  }));
  await nats.request('academic.integration.v1.syncCourses', {
    context: academicContext(requestId, 'academic:courses:sync'),
    payload: { courses },
  });
}

async function replaceAcademicSchedule({ groupCode, scope, records, items, requestId }) {
  const teacherIds = new Map(items.map((item) => [item.externalId, item.teacherExternalId]));
  const teachers = await resolveTeachers([...teacherIds.values()], requestId);
  await nats.request('academic.schedule.v1.replaceRange', {
    context: academicContext(requestId, 'academic:schedule:replace'),
    payload: {
      groupCode,
      from: scope.from,
      to: scope.to,
      lessons: records
        .filter(({ status }) => status === 'active')
        .map(({ externalId, date, subject, startsAt, endsAt, room, teacher, subgroup }) => ({
          teacherUserId: teachers.get(teacherIds.get(externalId)) ?? null,
          date,
          subject,
          startsAt: startsAt.length === 5 ? startsAt + ':00' : startsAt,
          endsAt: endsAt.length === 5 ? endsAt + ':00' : endsAt,
          room: room || null,
          teacher: teacher || null,
          subgroup: subgroup || null,
          sourceId: CLIENT_ID,
        })),
    },
  });
}

function stripClaimCode(record) {
  const { claimCode, claimCodeExpiresAt, ...person } = record;
  return person;
}

function getIdentityStatus({ record, status, identityEligible }) {
  if (status !== 'accepted' || record.status !== 'active') return 'inactive';
  if (!record.claimCode) return 'not_requested';
  return identityEligible ? 'ready' : 'pending_membership';
}

function serializeImport(importRun) {
  const result = importRun.result || {};
  return {
    id: importRun.id,
    dataset: importRun.dataset,
    sourceVersion: importRun.sourceVersion,
    status: importRun.status,
    receivedCount: importRun.receivedCount,
    acceptedCount: importRun.acceptedCount,
    rejectedCount: importRun.rejectedCount,
    items: result.items || [],
    ...(result.errorCode ? { errorCode: result.errorCode } : {}),
    createdAt: importRun.createdAt,
    updatedAt: importRun.updatedAt,
  };
}
