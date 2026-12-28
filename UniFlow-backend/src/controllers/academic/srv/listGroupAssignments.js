import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments } from '#repos';

export default async ({ groupCode, userId }) => {
  const role = await getGroupRole({
    groupCode,
    userId,
  });
  return rAcademicAssignments.listForGroup({
    groupCode,
    teacher: role === 'teacher',
  });
};
