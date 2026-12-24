import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicCourses, rAcademicAssignments } from '#repos';

export default async ({ params, context }) => {
  const course = await rAcademicCourses.get(Number(params.courseId));
  const role = await getGroupRole({ groupCode: course.groupCode, userId: context.user.id });
  return rAcademicAssignments.list({
    courseId: course.id,
    includeDrafts: role === 'teacher' && course.teacherUserId === context.user.id,
  });
};
