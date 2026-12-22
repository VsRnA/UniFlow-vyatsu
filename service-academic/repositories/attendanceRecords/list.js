import db from '#db';

export default async (sessionId, options) => db.AttendanceRecord.findAll({
  ...options?.sequelizeOptions,
  where: { sessionId },
  order: [['userId', 'ASC']],
});
