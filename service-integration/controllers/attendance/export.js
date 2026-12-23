import nats from '#infrastructure/nats.js';
import signIntegrationAssertion from '#infrastructure/signIntegrationAssertion.js';
import backendInternalRequest from '#lib/backendInternalRequest.js';
import { invalidRequest, unavailable } from '#lib/errors.js';
import { rExports } from '#repositories';

const CLIENT_ID = 'vyatsu';

export default async ({ query, context }) => {
  const page = parsePositiveInteger(query.page, 1, 'page');
  const limit = parsePositiveInteger(query.limit, 100, 'limit');
  if (limit > 500) throw invalidRequest('limit не может быть больше 500');
  if (query.from > query.to) throw invalidRequest('Дата окончания диапазона раньше даты начала');

  const requestId = context.requestId;
  let pageResult;
  try {
    pageResult = await nats.request('academic.integration.v1.exportAttendance', {
      payload: {
        groupCode: query.groupCode,
        from: query.from,
        to: query.to,
        page,
        limit,
      },
      context: {
        requestId,
        integrationAssertion: signIntegrationAssertion({
          clientId: CLIENT_ID,
          scope: 'academic:attendance:export',
          requestId,
        }),
      },
    });
  } catch {
    throw unavailable();
  }

  const userIds = [...new Set(pageResult.items.map(({ userId }) => userId))];
  let identities = [];
  if (userIds.length) {
    try {
      const identityResponse = await backendInternalRequest({
        path: '/api/internal/integration/v1/attendance/identities',
        scope: 'backend:attendance:identity:lookup',
        requestId,
        body: { sourceId: CLIENT_ID, userIds },
      });
      identities = identityResponse.items || [];
    } catch {
      throw unavailable();
    }
  }
  const identitiesByUserId = new Map(identities.map(({ userId, externalPersonId }) => [
    userId,
    externalPersonId,
  ]));
  const items = [];
  let unmappedCount = 0;
  for (const attendance of pageResult.items) {
    const externalPersonId = identitiesByUserId.get(attendance.userId);
    if (!externalPersonId) {
      unmappedCount += 1;
      continue;
    }
    items.push({
      externalPersonId,
      groupCode: attendance.groupCode,
      date: attendance.date,
      subject: attendance.subject,
      startsAt: attendance.startsAt,
      endsAt: attendance.endsAt,
      room: attendance.room,
      state: attendance.state,
      changedAt: attendance.changedAt,
    });
  }

  await rExports.create({
    clientId: CLIENT_ID,
    requestId,
    groupCode: query.groupCode,
    fromDate: query.from,
    toDate: query.to,
    page,
    pageSize: limit,
    matchedCount: items.length,
    unmappedCount,
  });
  return {
    items,
    total: pageResult.total,
    page,
    limit,
    unmappedCount,
  };
};

function parsePositiveInteger(value, defaultValue, field) {
  if (value === undefined) return defaultValue;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw invalidRequest(`${field} должен быть положительным целым числом`);
  }
  return parsed;
}
