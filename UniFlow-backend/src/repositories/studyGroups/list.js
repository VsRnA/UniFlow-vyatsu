import { Op } from 'sequelize';
import db from '#db';

export default async (query, options) => {
  const where = {};
  if (query.isActive !== undefined) where.isActive = query.isActive;
  if (query.search !== undefined) {
    where[Op.or] = [
      { code: { [Op.like]: `%${query.search}%` } },
      { name: { [Op.like]: `%${query.search}%` } },
    ];
  }

  return db.StudyGroup.findAll({
    ...options?.sequelizeOptions,
    where,
    order: [['code', 'ASC']],
  });
};
