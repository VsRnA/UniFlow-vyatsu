import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicCourses, rAcademicCourseAnnouncements } from '#repos';

export default async ({ params, context }) => {
  const course = await rAcademicCourses.get(Number(params.courseId));
  await getGroupRole({ groupCode: course.groupCode, userId: context.user.id });
  return rAcademicCourseAnnouncements.list({ courseId: course.id });
};
