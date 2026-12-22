import { ConflictError, NotFoundError } from '#errors';
import { rStudyGroups, rUserGroupMemberships, rUsers } from '#repos';
import { assertCanManageMembers } from '../lib/authorization.js';

export default async ({ groupId, userId, role, actor }) => {
  const group = await rStudyGroups.get(groupId);
  if (!group.isActive) throw new NotFoundError('Учебная группа не активна');
  await rUsers.get(userId);

  let actorRole = actor.roles.includes('admin') ? 'admin' : null;
  if (!actorRole) {
    const actorMembership = await rUserGroupMemberships.find({
      userId: actor.id,
      groupId,
      status: 'active',
    });
    actorRole = actorMembership?.role;
  }
  assertCanManageMembers(actorRole, role);

  const currentMembership = await rUserGroupMemberships.find({ userId, groupId });
  if (currentMembership?.status === 'active') {
    throw new ConflictError('Пользователь уже состоит в учебной группе');
  }

  const membership = currentMembership
    ? await rUserGroupMemberships.restore({ userId, groupId, role, assignedByUserId: actor.id })
    : await rUserGroupMemberships.create({ userId, groupId, role, assignedByUserId: actor.id });

  if (!membership) throw new NotFoundError('Не удалось создать членство');
  return {
    userId: membership.userId,
    groupId: membership.groupId,
    role: membership.role,
    status: membership.status,
  };
};
