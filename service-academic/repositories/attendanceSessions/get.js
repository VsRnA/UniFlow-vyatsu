import db from '#db';

export default async (id, options) => db.AttendanceSession.findByPk(id, {
  ...options?.sequelizeOptions,
  include: [{ model: db.Schedule, as: 'schedule', required: true }],
});
