import { rUserGroupMemberships } from '#repos';

export default async ({ context }) => {
  const memberships = await rUserGroupMemberships.list({
    userId: context.user.id,
    status: 'active',
  });

  return memberships.map(({ role, group }) => ({
    id: group.id,
    code: group.code,
    name: group.name,
    role,
  }));
};
