import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicCourses } from '#repos';

export default async ({ query, context }) => {
  await getGroupRole({ groupCode: query.groupCode, userId: context.user.id });
  return rAcademicCourses.list(query.groupCode);
};
