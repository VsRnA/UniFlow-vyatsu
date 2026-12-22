import db from '#db';

export default async (query, options) => {
  const where = {};
  if (query.userId !== undefined) where.userId = query.userId;
  if (query.groupId !== undefined) where.groupId = query.groupId;
  if (query.status !== undefined) where.status = query.status;

  return db.UserGroupMembership.findOne({
    ...options?.sequelizeOptions,
    where,
  });
};
