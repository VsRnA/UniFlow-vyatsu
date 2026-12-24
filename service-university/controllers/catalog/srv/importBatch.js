import { sequelize } from '#infrastructure/sequelize.js';
import { rCatalog } from '#repositories';

const RELATIONS_BY_DATASET = {
  faculties: [['parent_faculty', 'parentFacultyExternalId', 'faculties', true]],
  programs: [['faculty', 'facultyExternalId', 'faculties']],
  groups: [
    ['faculty', 'facultyExternalId', 'faculties'],
    ['program', 'programExternalId', 'programs'],
    ['period', 'periodExternalId', 'academic-periods'],
  ],
  memberships: [
    ['person', 'personExternalId', 'people'],
    ['group', 'groupExternalId', 'groups'],
    ['period', 'periodExternalId', 'academic-periods'],
  ],
  'teaching-assignments': [
    ['discipline', 'disciplineExternalId', 'disciplines'],
    ['group', 'groupExternalId', 'groups'],
    ['period', 'periodExternalId', 'academic-periods'],
    ['teacher', 'teacherExternalId', 'people'],
  ],
  schedule: [
    ['group', 'groupExternalId', 'groups'],
    ['assignment', 'assignmentExternalId', 'teaching-assignments', true],
  ],
};

export default async ({ sourceId, dataset, sourceVersion, scope, records }) => sequelize.transaction(async (transaction) => {
  const externalIds = records.map((record) => getExternalId(dataset, record));
  if (new Set(externalIds).size !== externalIds.length) {
    const error = new Error('В одном пакете повторяется внешний идентификатор');
    error.code = 'ERR_VALIDATION';
    throw error;
  }

  if (dataset === 'schedule') {
    const group = await rCatalog.findRecord({
      sourceId,
      dataset: 'groups',
      externalId: scope.groupExternalId,
    }, { transaction, lock: transaction.LOCK.SHARE });
    assertActiveReference({
      dataset,
      externalId: scope.groupExternalId,
      field: 'scope.groupExternalId',
      targetDataset: 'groups',
      target: group,
      targetExternalId: scope.groupExternalId,
    });
    await cancelMissingSchedule({ sourceId, groupId: group.id, scope, records, sourceVersion, transaction });
  }

  const savedRecords = [];
  for (const record of records) {
    const externalId = getExternalId(dataset, record);
    const data = getStoredData(record);
    const catalogRecord = await rCatalog.upsertRecord({
      sourceId,
      dataset,
      externalId,
      name: data.name || data.subject || null,
      code: data.code || null,
      status: data.status || 'active',
      sourceVersion,
      data,
    }, { transaction });

    if (dataset === 'people') {
      await rCatalog.upsertUniversityPerson({ sourceId, sourceVersion, externalId, person: record }, { transaction });
    }
    savedRecords.push({ catalogRecord, record, externalId });
  }

  for (const saved of savedRecords) {
    const resolvedReferences = await resolveReferences({ sourceId, dataset, saved, transaction });
    assertRelationsMatch(dataset, saved, resolvedReferences);
    const relations = Object.entries(resolvedReferences).map(([relationType, target]) => ({
      sourceRecordId: saved.catalogRecord.id,
      relationType,
      targetRecordId: target.id,
    }));
    await rCatalog.replaceRelations({ sourceRecordId: saved.catalogRecord.id, relations }, { transaction });
    saved.resolvedReferences = resolvedReferences;
  }

  const items = [];
  for (const saved of savedRecords) {
    const item = { externalId: saved.externalId, status: 'accepted' };
    if (dataset === 'people' && saved.record.status === 'active') {
      item.identityEligible = await hasActiveMembership(saved.catalogRecord.id, transaction);
    }
    if (dataset === 'memberships') {
      item.identityEligible = await hasActiveMembership(saved.resolvedReferences.person.id, transaction);
    }
    if (dataset === 'teaching-assignments') {
      item.groupCode = saved.resolvedReferences.group.code;
      item.courseName = saved.resolvedReferences.discipline.data.name;
    }
    if (dataset === 'schedule') {
      item.groupCode = saved.resolvedReferences.group.code;
      item.teacherExternalId = saved.resolvedReferences.assignment?.data.teacherExternalId;
    }
    items.push(item);
  }

  const identityEligibility = [];
  if (dataset === 'groups' || dataset === 'academic-periods') {
    const affectedPeople = new Map();
    for (const saved of savedRecords) {
      const relationType = dataset === 'groups' ? 'group' : 'period';
      const memberships = await rCatalog.listIncomingRelations({
        targetRecordId: saved.catalogRecord.id,
        relationType,
      }, { transaction });
      for (const { sourceRecord: membership } of memberships) {
        if (membership.dataset !== 'memberships') continue;
        const person = (membership.outgoingRelations || []).find(({ relationType: type }) => type === 'person')?.targetRecord;
        if (person?.dataset === 'people') affectedPeople.set(person.id, person.externalId);
      }
    }
    for (const [personRecordId, externalPersonId] of affectedPeople) {
      identityEligibility.push({
        externalPersonId,
        hasActiveMembership: await hasActiveMembership(personRecordId, transaction),
      });
    }
  }

  if (dataset === 'schedule') {
    const group = await rCatalog.findRecord({
      sourceId,
      dataset: 'groups',
      externalId: scope.groupExternalId,
    }, { transaction });
    return { groupCode: group.code, items };
  }
  return { items, ...(identityEligibility.length ? { identityEligibility } : {}) };
});

async function resolveReferences({ sourceId, dataset, saved, transaction }) {
  const references = {};
  for (const [relationType, field, targetDataset, optional = false] of RELATIONS_BY_DATASET[dataset] || []) {
    if (optional && saved.record[field] === undefined) continue;
    const target = await rCatalog.findRecord({
      sourceId,
      dataset: targetDataset,
      externalId: saved.record[field],
    }, { transaction, lock: transaction.LOCK.SHARE });
    assertActiveReference({
      dataset,
      externalId: saved.externalId,
      field,
      targetDataset,
      target,
      targetExternalId: saved.record[field],
    });
    references[relationType] = target;
  }
  return references;
}

function assertActiveReference({ dataset, externalId, field, targetDataset, target, targetExternalId }) {
  if (target && target.status !== 'inactive') return;
  const error = new Error(
    `Запись ${dataset}/${externalId} ссылается на отсутствующую или неактивную `
    + `${targetDataset}/${targetExternalId} в поле ${field}`,
  );
  error.code = 'ERR_VALIDATION';
  throw error;
}

function assertRelationsMatch(dataset, saved, references) {
  if (dataset === 'groups'
    && references.program.data.facultyExternalId !== saved.record.facultyExternalId) {
    throw invalidReference({
      dataset,
      externalId: saved.externalId,
      field: 'programExternalId',
      referencedExternalId: saved.record.programExternalId,
      referencedDataset: 'programs in the selected faculty',
    });
  }

  if (dataset === 'memberships' || dataset === 'teaching-assignments') {
    if (references.group.data.periodExternalId !== saved.record.periodExternalId) {
      throw invalidReference({
        dataset,
        externalId: saved.externalId,
        field: 'periodExternalId',
        referencedExternalId: saved.record.periodExternalId,
        referencedDataset: 'the selected group period',
      });
    }
  }

  if (dataset === 'memberships' && saved.record.role === 'teacher'
    && references.person.data.personType !== 'employee') {
    throw invalidReference({
      dataset, externalId: saved.externalId, field: 'personExternalId',
      referencedExternalId: saved.record.personExternalId, referencedDataset: 'employees',
    });
  }

  if (dataset === 'teaching-assignments' && references.teacher.data.personType !== 'employee') {
    throw invalidReference({
      dataset, externalId: saved.externalId, field: 'teacherExternalId',
      referencedExternalId: saved.record.teacherExternalId, referencedDataset: 'employees',
    });
  }

  if (dataset === 'schedule' && references.assignment
    && references.assignment.data.groupExternalId !== saved.record.groupExternalId) {
    throw invalidReference({
      dataset,
      externalId: saved.externalId,
      field: 'assignmentExternalId',
      referencedExternalId: saved.record.assignmentExternalId,
      referencedDataset: 'assignments for the selected group',
    });
  }
}

async function hasActiveMembership(personRecordId, transaction) {
  const today = new Date().toISOString().slice(0, 10);
  const relations = await rCatalog.listIncomingRelations({
    targetRecordId: personRecordId,
    relationType: 'person',
  }, { transaction });
  return relations.some(({ sourceRecord }) => {
    const membership = sourceRecord.data;
    if (sourceRecord.dataset !== 'memberships' || sourceRecord.status !== 'active'
      || (membership.validFrom && membership.validFrom > today)
      || (membership.validTo && membership.validTo < today)) return false;
    const links = sourceRecord.outgoingRelations || [];
    return ['group', 'period'].every((relationType) => links.some(({ relationType: actualType, targetRecord }) => (
      actualType === relationType
      && targetRecord?.status === 'active'
      && targetRecord.dataset === (relationType === 'group' ? 'groups' : 'academic-periods')
    )));
  });
}

async function cancelMissingSchedule({ sourceId, groupId, scope, records, sourceVersion, transaction }) {
  const scheduleRelations = await rCatalog.listScheduleRelationsForGroup({ sourceId, groupId }, { transaction });
  const importedExternalIds = new Set(records.map(({ externalId }) => externalId));
  for (const { sourceRecord } of scheduleRelations) {
    const schedule = sourceRecord;
    if (schedule.data.date < scope.from || schedule.data.date > scope.to
      || importedExternalIds.has(schedule.externalId)) continue;
    await rCatalog.updateRecord(schedule, {
      status: 'cancelled',
      sourceVersion,
      data: { ...schedule.data, status: 'cancelled' },
    }, { transaction });
  }
}

function invalidReference({ dataset, externalId, field, referencedExternalId, referencedDataset }) {
  const error = new Error(
    `Запись ${dataset}/${externalId} ссылается на некорректную связь ${referencedDataset}/${referencedExternalId} в поле ${field}`,
  );
  error.code = 'ERR_VALIDATION';
  return error;
}

function getExternalId(dataset, record) {
  return dataset === 'people' ? record.externalPersonId : record.externalId;
}

function getStoredData(record) {
  const { claimCode, claimCodeExpiresAt, ...data } = record;
  return data;
}
