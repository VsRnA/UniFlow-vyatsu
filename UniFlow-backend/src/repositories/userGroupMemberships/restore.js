import db from '#db';

export default async ({ userId, groupId, role, assignedByUserId }, options) => {
  const [updatedCount] = await db.UserGroupMembership.update({
    role,
    status: 'active',
    assignedByUserId,
  }, {
    ...options?.sequelizeOptions,
    where: {
      userId,
      groupId,
      status: 'removed',
    },
  });

  if (!updatedCount) return null;
  return db.UserGroupMembership.findOne({
    ...options?.sequelizeOptions,
    where: { userId, groupId },
  });
};
