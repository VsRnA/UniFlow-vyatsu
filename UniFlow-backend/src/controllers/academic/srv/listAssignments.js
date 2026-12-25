import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicCourses, rAcademicAssignments } from '#repos';

export default async ({ courseId, userId }) => {
  const course = await rAcademicCourses.get(courseId);
  const role = await getGroupRole({ groupCode: course.groupCode, userId });

  return rAcademicAssignments.list({
    courseId: course.id,
    includeDrafts: role === 'teacher' && course.teacherUserId === userId,
  });
};
