import db from '#db';

export default (query, options) => {
  const where = {};
  if (query.id !== undefined) where.id = query.id;
  if (query.groupId !== undefined) where.groupId = query.groupId;
  if (query.userId !== undefined) where.userId = query.userId;
  if (query.teacherId !== undefined) where.teacherId = query.teacherId;
  if (query.courseId !== undefined) where.courseId = query.courseId;
  return db.FinalResult.findAll({
    ...options?.sequelizeOptions,
    where,
    order: [['id', 'DESC']],
  });
};
