import { ValidationError } from '#errors';
import { rStudyGroups, rUserGroupMemberships } from '#repos';

export default async (groupCode, recipientIds) => {
  if (recipientIds == null) return null;
  if (typeof recipientIds === 'string' && !/^[1-9][0-9]{0,9}(,[1-9][0-9]{0,9}){0,499}$/.test(recipientIds)) {
    throw new ValidationError('Проверьте список получателей');
  }
  const ids = typeof recipientIds === 'string' ? recipientIds.split(',').map(Number) : recipientIds;
  if (!Array.isArray(ids) || !ids.length || ids.length > 500 || new Set(ids).size !== ids.length
    || ids.some((id) => !Number.isInteger(id) || id < 1 || id > 2147483647)) {
    throw new ValidationError('Проверьте список получателей');
  }
  const group = await rStudyGroups.find({
    code: groupCode,
    isActive: true,
  });
  if (!group) throw new ValidationError('Группа недоступна');
  const members = await rUserGroupMemberships.list({
    groupId: group.id,
    userId: ids,
    status: 'active',
  });
  const students = new Set(members.filter((m) => ['student', 'leader'].includes(m.role)).map((m) => m.userId));
  if (ids.some((id) => !students.has(id))) throw new ValidationError('Выберите студентов из текущей группы');
  return ids;
};
