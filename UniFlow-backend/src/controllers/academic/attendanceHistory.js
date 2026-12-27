import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicAttendance } from '#repos';

export default async ({ query, context }) => {
  const role = await getGroupRole({ groupCode: query.groupCode, userId: context.user.id });
  return rAcademicAttendance.history({
    groupCode: query.groupCode,
    term: query.term,
    teaching: role === 'teacher',
    includeOpen: query.includeOpen === true || query.includeOpen === 'true',
  });
};
