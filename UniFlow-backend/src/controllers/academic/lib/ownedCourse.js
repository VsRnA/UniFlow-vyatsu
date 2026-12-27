import { ForbiddenError } from '#errors';
import { rAcademicCourses } from '#repos';
import { assertTeacher, getGroupRole } from '#services/groupAccess.js';

export default async (courseId, userId) => {
  const course = await rAcademicCourses.get(courseId);
  assertTeacher(await getGroupRole({
    groupCode: course.groupCode,
    userId,
  }));
  if (course.teacherUserId !== userId) throw new ForbiddenError('Операция доступна преподавателю курса');
  return course;
};
