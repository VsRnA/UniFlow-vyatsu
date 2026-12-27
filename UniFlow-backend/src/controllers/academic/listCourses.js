import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicCourses, rUsers } from '#repos';

export default async ({ query, context }) => {
  const role = await getGroupRole({ groupCode: query.groupCode, userId: context.user.id });
  const courses = await rAcademicCourses.list(query.groupCode);
  if (!courses.length) return [];
  const ids = [...new Set(courses.map(course => course.teacherUserId))];
  const teachers = await rUsers.listNames({ ids });
  const names = new Map(teachers.map(({ id, lastName, firstName, middleName }) => {
    const initials = [firstName, middleName].filter(Boolean).map(name => name[0] + '.');
    return [id, [lastName, ...initials].join(' ')];
  }));
  return courses.map(({ examQuestions, ...course }) => ({
    ...course,
    ...(role === 'teacher' && course.teacherUserId === context.user.id && { examQuestions }),
    teacherName: names.get(course.teacherUserId) ?? null,
  }));
};
