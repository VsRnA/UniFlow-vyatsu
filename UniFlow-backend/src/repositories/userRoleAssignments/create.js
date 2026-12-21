import db from '#db';

export default async ({ userId, roleIds }, options) => {
  if (!roleIds?.length) return [];
  return db.UserRoleAssignment.bulkCreate(
    roleIds.map((userRoleId) => ({
      userId,
      userRoleId,
    })),
    {
      ...options?.sequelizeOptions,
      ignoreDuplicates: true,
    },
  );
};
