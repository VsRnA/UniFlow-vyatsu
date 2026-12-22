import { assertTeacher, getGroupRole } from '#services/groupAccess.js';
import { rAcademicCourses } from '#repos';

export default async ({ payload, context }) => {
  const role = await getGroupRole({ groupCode: payload.groupCode, userId: context.user.id });
  assertTeacher(role);
  return rAcademicCourses.create({
    groupCode: payload.groupCode,
    name: payload.name.trim(),
    termCode: payload.termCode,
  });
};
