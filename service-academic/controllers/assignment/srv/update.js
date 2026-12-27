import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { NotFoundError } from '#errors';
import { rCourses, rAssignments } from '#repositories';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const { courseId, assignmentId, title, instructions, dueAt, allowResubmission } = payload;
  const course = await rCourses.get(courseId);
  assertCourseTeacher(course, userId);
  const [changed] = await rAssignments.update({
    id: assignmentId,
    courseId,
    values: { title: title.trim(), instructions: instructions.trim(), dueAt, allowResubmission },
  });
  if (!changed) throw new NotFoundError('Задание недоступно для редактирования');
  return { id: assignmentId };
};
