import { ValidationError } from '#errors';
import { rAcademicAttendance, rExternalIdentities, rIntegrationAttendance } from '#repos';
import signIntegrationAssertion from '#infrastructure/signIntegrationAssertion.js';

export default async ({ query, context }) => {
  if (query.from > query.to) throw new ValidationError('Дата окончания диапазона раньше даты начала');

  const { requestId } = context;
  const page = query.page ?? 1;
  const limit = query.limit ?? 100;
  const pageResult = await rAcademicAttendance.exportForIntegration({
    groupCode: query.groupCode,
    from: query.from,
    to: query.to,
    page,
    limit,
  }, {
    context: {
      requestId,
      integrationAssertion: signIntegrationAssertion({
        scope: 'academic:attendance:export',
        requestId,
      }),
    },
  });

  const userIds = [...new Set(pageResult.items.map(({ userId }) => userId))];
  const identities = userIds.length
    ? await rExternalIdentities.resolveForUsers({ sourceId: 'vyatsu', userIds })
    : [];

  return rIntegrationAttendance.formatExport({
    groupCode: query.groupCode,
    from: query.from,
    to: query.to,
    page,
    limit,
    items: pageResult.items,
    total: pageResult.total,
    identities: identities.map(({ userId, externalPersonId }) => ({ userId, externalPersonId })),
  });
};
