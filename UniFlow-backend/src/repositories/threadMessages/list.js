import db from '#db';

export default (query, options) => {
  const where = {};
  if (query.id !== undefined) where.id = query.id;
  if (query.threadId !== undefined) where.threadId = query.threadId;
  if (query.userId !== undefined) where.userId = query.userId;
  return db.ThreadMessage.findAll({
    ...options?.sequelizeOptions,
    where,
    attributes: { exclude: ['fileData'] },
    order: [['id', 'DESC']],
  });
};
