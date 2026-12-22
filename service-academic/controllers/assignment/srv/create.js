import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { NotFoundError } from '#errors';
import { rAssignments, rCourses } from '#repositories';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const course = await rCourses.get(payload.courseId);
  if (!course) throw new NotFoundError('Учебный курс не найден');
  assertCourseTeacher(course, userId);

  const assignment = await rAssignments.create({
    courseId: course.id,
    title: payload.title,
    instructions: payload.instructions,
    assignmentType: payload.assignmentType,
    dueAt: payload.dueAt,
    state: payload.state ?? 'published',
    allowResubmission: payload.allowResubmission ?? false,
    createdByUserId: userId,
  });
  return {
    id: assignment.id,
    courseId: assignment.courseId,
    title: assignment.title,
    instructions: assignment.instructions,
    assignmentType: assignment.assignmentType,
    dueAt: assignment.dueAt,
    state: assignment.state,
    allowResubmission: assignment.allowResubmission,
  };
};
