import { rExports } from '#repositories';

export default async ({
  clientId,
  requestId,
  groupCode,
  fromDate,
  toDate,
  page,
  limit,
  pageResult,
  identities,
}) => {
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
    clientId,
    requestId,
    groupCode,
    fromDate,
    toDate,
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
