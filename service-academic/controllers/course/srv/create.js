import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rCourses } from '#repositories';

export default async ({ groupCode, name, termCode, context }) => {
  const { userId } = assertServiceUser(context);
  const course = await rCourses.create({
    groupCode,
    name,
    termCode: termCode ?? null,
    teacherUserId: userId,
  });
  return {
    id: course.id,
    groupCode: course.groupCode,
    name: course.name,
    termCode: course.termCode,
    teacherUserId: course.teacherUserId,
  };
};
