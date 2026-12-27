import db from '#db';

export default async (query, options) => {
  const where = {};
  if (query.userId !== undefined) where.userId = query.userId;
  if (query.groupId !== undefined) where.groupId = query.groupId;
  if (query.role !== undefined) where.role = query.role;
  if (query.status !== undefined) where.status = query.status;

  return db.UserGroupMembership.findAll({
    ...options?.sequelizeOptions,
    where,
    include: options?.sequelizeOptions?.include ?? [
      { model: db.StudyGroup, as: 'group' },
      { model: db.User, as: 'user' },
    ],
    order: [['createdAt', 'ASC']],
  });
};
