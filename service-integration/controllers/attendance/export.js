import nats from '#infrastructure/nats.js';
import signIntegrationAssertion from '#infrastructure/signIntegrationAssertion.js';
import { invalidRequest, unavailable } from '#lib/errors.js';
import formatAttendanceExport from './srv/formatExport.js';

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
      const identityResponse = await nats.request('backend.attendance.identities.v1.resolve', {
        payload: { sourceId: CLIENT_ID, userIds },
        context: { requestId },
      });
      identities = identityResponse.items || [];
    } catch {
      throw unavailable();
    }
  }
  return formatAttendanceExport({
    clientId: CLIENT_ID,
    requestId,
    groupCode: query.groupCode,
    fromDate: query.from,
    toDate: query.to,
    page,
    limit,
    pageResult,
    identities,
  });
};

function parsePositiveInteger(value, defaultValue, field) {
  if (value === undefined) return defaultValue;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw invalidRequest(`${field} должен быть положительным целым числом`);
  }
  return parsed;
}
