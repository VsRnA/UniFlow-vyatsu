import { rCourses } from '#repositories';

export default async (query) => {
  const courses = await rCourses.list(query);
  return courses.map((course) => ({
    id: course.id,
    groupCode: course.groupCode,
    name: course.name,
    termCode: course.termCode,
    teacherUserId: course.teacherUserId,
  }));
};
