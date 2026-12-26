import nats from '#infrastructure/nats.js';

export default async (query, options) => {
  if (query.teacherUserId !== undefined) {
    return nats.request(
      'academic.schedule.v1.getTeacherRange',
      {
        payload: {
          teacherUserId: query.teacherUserId,
          from: query.from,
          to: query.to,
        },
      },
      { timeout: options?.timeout ?? 5000 },
    );
  }

  const hasDateRange = query.from || query.to;
  const payload = hasDateRange
    ? {
      groupCode: query.groupCode,
      ...(query.kind && { kind: query.kind }),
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
