import nats from '#infrastructure/nats.js';

export default async (query, options) => {
  const hasDateRange = query.from || query.to;
  const payload = hasDateRange
    ? {
      groupCode: query.groupCode,
      from: query.from,
      to: query.to,
    }
    : { groupCode: query.groupCode };
  const operation = hasDateRange ? 'getRange' : 'getToday';
  const timeout = options?.timeout ?? (hasDateRange ? 5000 : 3000);

  return nats.request(
    `academic.schedule.v1.${operation}`,
    { payload },
    { timeout },
  );
};
