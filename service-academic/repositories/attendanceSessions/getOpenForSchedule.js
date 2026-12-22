import db, { Op } from '#db';

export default async (scheduleId, options) => db.AttendanceSession.findOne({
  ...options?.sequelizeOptions,
  where: { scheduleId, state: 'open', closesAt: { [Op.gt]: new Date() } },
});
