import { rStudyGroups, rUserGroupMemberships } from '#repos';
import { assertCanViewMembers } from '../lib/authorization.js';
import { ForbiddenError } from '#errors';

export default async ({ groupId, actor }) => {
  const group = await rStudyGroups.get(groupId);
  if (!group.isActive) throw new ForbiddenError('Учебная группа не активна');
  const actorMembership = actor.roles.includes('admin')
    ? null
    : await rUserGroupMemberships.find({ userId: actor.id, groupId, status: 'active' });
  const actorRole = actor.roles.includes('admin') ? 'admin' : actorMembership?.role;
  if (!actorRole) throw new ForbiddenError('Вы не состоите в этой группе');
  assertCanViewMembers(actorRole);

  const memberships = await rUserGroupMemberships.list({ groupId, status: 'active' });
  return memberships.map(({ userId, role, user }) => ({
    userId,
    firstName: user.firstName,
    lastName: user.lastName,
    role,
  }));
};
