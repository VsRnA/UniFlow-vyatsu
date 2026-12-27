import { rUserGroupMemberships } from '#repos';

export default async ({ context: { user } }) => {
  const memberships = await rUserGroupMemberships.list({ userId: user.id, status: 'active' }, {
    sequelizeOptions: {
      attributes: ['role'],
      include: [{ association: 'group', attributes: ['id', 'code', 'name', 'isActive'], where: { isActive: true } }],
    },
  });
  const groups = memberships.filter(item => item.group.isActive).map(({ group, role }) => ({
    id: group.id, code: group.code, name: group.name, role,
  }));
  return { user, groups };
};
