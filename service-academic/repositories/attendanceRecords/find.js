import db from '#db';

export default async ({ sessionId, userId }, options) => db.AttendanceRecord.findOne({
  ...options?.sequelizeOptions,
  where: { sessionId, userId },
});
