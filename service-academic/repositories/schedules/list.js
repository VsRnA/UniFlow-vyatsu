import db, { Op } from '#db';

export default async (query, options) => {
  const where = {};

  if (query.groupCode !== undefined) where.groupCode = query.groupCode;
  if (query.teacherUserId !== undefined) where.teacherUserId = query.teacherUserId;
  if (query.from !== undefined || query.to !== undefined) {
    where.date = {};
    if (query.from !== undefined) where.date[Op.gte] = query.from;
    if (query.to !== undefined) where.date[Op.lte] = query.to;
  }

  return db.Schedule.findAll({
    ...options?.sequelizeOptions,
    where,
    order: [['date', 'ASC'], ['startsAt', 'ASC']],
  });
};
