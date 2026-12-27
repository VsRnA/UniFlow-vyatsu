import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rCourses, rCourseMaterials } from '#repositories';

export default async (query) => {
  const courses = await rCourses.list(query);
  if (!courses.length) return [];
  const questions = await rCourses.listExamQuestions({ subjects: [...new Set(courses.map(course => course.name))] });
  const viewerId = query.context?.userAssertion ? assertServiceUser(query.context).userId : null;
  const latest = await rCourseMaterials.latest({ viewerId, courseIds: courses.map(course => course.id) });
  const published = new Map(latest.map(row => [row.courseId, row]));
  return courses.map((course) => ({
    id: course.id,
    groupCode: course.groupCode,
    name: course.name,
    examQuestions: questions.filter(row => row.subject === course.name).map(row => row.prompt),
    latestMaterialAt: published.get(course.id)?.publishedAt?.toISOString() ?? null,
    materialCount: published.get(course.id)?.materialCount ?? 0,
    termCode: course.termCode,
    teacherUserId: course.teacherUserId,
  }));
};
