import db from '#db';

export default (query, options) => db.UserGroupMembership.count({
  ...options?.sequelizeOptions,
  where: { groupId: query.groupId, status: query.status, role: query.roles },
});
