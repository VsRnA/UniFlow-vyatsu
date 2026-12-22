import { NotFoundError } from '#errors';
import { rStudyGroups, rUserGroupMemberships } from '#repos';
import { assertCanManageMembers } from '../lib/authorization.js';

export default async ({ groupId, userId, actor }) => {
  const group = await rStudyGroups.get(groupId);
  if (!group.isActive) throw new NotFoundError('Учебная группа не активна');
  const membership = await rUserGroupMemberships.find({
    userId,
    groupId,
    status: 'active',
  });
  if (!membership) throw new NotFoundError('Активное членство в группе не найдено');

  let actorRole = actor.roles.includes('admin') ? 'admin' : null;
  if (!actorRole) {
    const actorMembership = await rUserGroupMemberships.find({
      userId: actor.id,
      groupId,
      status: 'active',
    });
    actorRole = actorMembership?.role;
  }
  assertCanManageMembers(actorRole, membership.role);

  await rUserGroupMemberships.remove({
    userId,
    groupId,
    assignedByUserId: actor.id,
  });
  return {
    userId,
    groupId,
    status: 'removed',
  };
};
