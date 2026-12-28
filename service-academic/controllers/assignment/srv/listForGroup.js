import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAssignments, rCourses } from '#repositories';
import withProgress from '../lib/withProgress.js';

export default async ({ groupCode, teacher, context }) => {
  const { userId } = assertServiceUser(context);
  const courses = await rCourses.list({ groupCode }, {
    sequelizeOptions: { attributes: ['id', 'teacherUserId'] },
  });
  if (!courses.length) return [];

  const owned = new Set(courses.filter((course) => teacher && course.teacherUserId === userId)
    .map((course) => course.id));
  const assignments = await rAssignments.list({
    courseId: courses.map((course) => course.id),
    includeDrafts: owned.size > 0,
  });
  const visible = assignments.filter((row) => row.state === 'published' || owned.has(row.courseId));
  return withProgress(visible, context);
};
