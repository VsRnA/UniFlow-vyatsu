import db from '#db';

export default async (query, options) => {
  const where = {};
  if (query.id !== undefined) where.id = query.id;
  if (query.code !== undefined) where.code = query.code;
  if (query.isActive !== undefined) where.isActive = query.isActive;

  return db.StudyGroup.findOne({
    ...options?.sequelizeOptions,
    where,
  });
};
