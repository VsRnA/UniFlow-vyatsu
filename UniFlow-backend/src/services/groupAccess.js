import { ForbiddenError, NotFoundError } from '#errors';
import { rStudyGroups, rUserGroupMemberships } from '#repos';

export async function getGroupMembership({ groupCode, userId }) {
  const group = await rStudyGroups.find({
    code: groupCode,
    isActive: true,
  });
  if (!group) throw new NotFoundError('Учебная группа не найдена');

  const membership = await rUserGroupMemberships.find({
    userId,
    groupId: group.id,
    status: 'active',
  });
  if (!membership) throw new ForbiddenError('Подтверждённое членство в группе требуется');
  return membership;
}

export async function getGroupRole(query) {
  const membership = await getGroupMembership(query);
  return membership.role;
}

export function assertTeacher(role) {
  if (role !== 'teacher') throw new ForbiddenError('Операция доступна преподавателю группы');
}

export function assertStudent(role) {
  if (!['student', 'leader'].includes(role)) throw new ForbiddenError('Требуется роль студента или старосты');
}
