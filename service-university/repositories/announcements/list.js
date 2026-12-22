import db from '#db';
import { Op } from 'sequelize';

export default async (query) => {
  const where = { isPublished: true };
  if (query.beforeId !== undefined) where.id = { [Op.lt]: query.beforeId };

  return db.Announcement.findAll({
    where,
    order: [['publishedAt', 'DESC'], ['id', 'DESC']],
    limit: query.limit,
  });
};
