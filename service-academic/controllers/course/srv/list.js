import { rCourses, rCourseMaterials } from '#repositories';

export default async (query) => {
  const courses = await rCourses.list(query);
  const latest = await rCourseMaterials.latest({ courseIds: courses.map(course => course.id) });
  const published = new Map(latest.map(row => [row.courseId, row.publishedAt.toISOString()]));
  return courses.map((course) => ({
    id: course.id,
    groupCode: course.groupCode,
    name: course.name,
    latestMaterialAt: published.get(course.id) ?? null,
    termCode: course.termCode,
    teacherUserId: course.teacherUserId,
  }));
};
