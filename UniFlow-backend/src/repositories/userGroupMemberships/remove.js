import db from '#db';

export default async ({ userId, groupId, assignedByUserId }, options) => {
  const [updatedCount] = await db.UserGroupMembership.update({
    status: 'removed',
    assignedByUserId,
  }, {
    ...options?.sequelizeOptions,
    where: {
      userId,
      groupId,
      status: 'active',
    },
  });

  return updatedCount;
};
