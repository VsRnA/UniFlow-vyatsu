import { NotFoundError } from '#errors';
import { rAssignments } from '#repositories';
import assertServiceUser from '#infrastructure/serviceUserContext.js';

export default async ({ id, context }) => {
  const { userId } = assertServiceUser(context);
  const assignment = await rAssignments.get(id);
  if (!assignment?.course?.isActive || (assignment.state !== 'published' && assignment.course.teacherUserId !== userId)) {
    throw new NotFoundError('Задание не найдено');
  }
  return {
    id: assignment.id,
    courseId: assignment.courseId,
    groupCode: assignment.course.groupCode,
    title: assignment.title,
    details: assignment.details,
    instructions: assignment.instructions,
    assignmentType: assignment.assignmentType,
    dueAt: assignment.dueAt,
    allowResubmission: assignment.allowResubmission,
    state: assignment.state,
  };
};
