import db from '#db';

export default (query, options) => {
  const where = {};
  if (query.id !== undefined) where.id = query.id;
  if (query.groupId !== undefined) where.groupId = query.groupId;
  if (query.teacherId !== undefined) where.teacherId = query.teacherId;
  return db.Quiz.findAll({
    ...options?.sequelizeOptions,
    where,
    order: [['id', 'DESC']],
  });
};
