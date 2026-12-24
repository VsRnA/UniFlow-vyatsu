import { getGroupRole } from '#services/groupAccess.js';
import { NotFoundError } from '#errors';
import { rStudyGroups, rUsers } from '#repos';

export default async ({ userId, groupId }) => {
  const group = groupId === null ? null : await rStudyGroups.find({
    id: groupId,
    isActive: true,
  });
  if (groupId !== null && !group) {
    throw new NotFoundError('Активная учебная группа не найдена', {
      data: { groupId },
    });
  }
  if (group) await getGroupRole({ groupCode: group.code, userId });
  await rUsers.updateSelectedGroup({ userId, groupId });

  return group && {
    id: group.id,
    code: group.code,
    name: group.name,
  };
};
