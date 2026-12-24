import db, { Op } from '#db';

export default async (query, options) => {
  const where = {};
  if (query.excludeIds?.length) where.id = { [Op.notIn]: query.excludeIds };

  if (query.groupCode !== undefined) where.groupCode = query.groupCode;
  if (query.from !== undefined || query.to !== undefined) {
    where.date = {};
    if (query.from !== undefined) where.date[Op.gte] = query.from;
    if (query.to !== undefined) where.date[Op.lte] = query.to;
  }

  return db.Schedule.destroy({
    ...options?.sequelizeOptions,
    where,
  });
};
