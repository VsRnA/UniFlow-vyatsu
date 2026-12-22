import { NotFoundError } from '#errors';
import { rCourses } from '#repositories';

export default async ({ id }) => {
  const course = await rCourses.get(id);
  if (!course || !course.isActive) throw new NotFoundError('Учебный курс не найден');
  return {
    id: course.id,
    groupCode: course.groupCode,
    name: course.name,
    termCode: course.termCode,
    teacherUserId: course.teacherUserId,
  };
};
