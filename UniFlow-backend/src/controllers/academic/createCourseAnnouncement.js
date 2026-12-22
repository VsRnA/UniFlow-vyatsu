import { assertTeacher, getGroupRole } from '#services/groupAccess.js';
import { rAcademicCourses, rAcademicCourseAnnouncements } from '#repos';

export default async ({ params, payload, context }) => {
  const course = await rAcademicCourses.get(Number(params.courseId));
  const role = await getGroupRole({ groupCode: course.groupCode, userId: context.user.id });
  assertTeacher(role);
  return rAcademicCourseAnnouncements.create({
    courseId: course.id,
    title: payload.title.trim(),
    body: payload.body.trim(),
  });
};
