import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { NotFoundError } from '#errors';
import { rCourses, rCourseMaterials } from '#repositories';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const { courseId, materialId, title, description, recipientIds } = payload;
  const course = await rCourses.get(courseId);
  assertCourseTeacher(course, userId);
  const [changed] = await rCourseMaterials.update({
    id: materialId,
    courseId,
    values: { title: title.trim(), description: description?.trim() || null, recipientIds },
  });
  if (!changed) throw new NotFoundError('Материал курса не найден');
  return { id: materialId };
};
