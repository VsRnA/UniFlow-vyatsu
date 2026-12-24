import db, { Op } from '#db';

export default (query, options) => db.AttendanceSession.findAll({
  ...options?.sequelizeOptions,
  attributes: ['scheduleId'],
  where: { scheduleId: { [Op.in]: query.scheduleIds } },
});
