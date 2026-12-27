import serialize from './serialize.js';
import { ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAssignments, rSubmissions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const assignment = await rAssignments.get(payload.assignmentId);
  if (!assignment) throw new NotFoundError('Задание не найдено');
  const course = assignment.course;
  if (payload.forTeacher && course.teacherUserId !== userId) throw new ForbiddenError('Нет доступа к сдачам');
  const submissions = await rSubmissions.list({
    assignmentId: assignment.id,
    ...(payload.forTeacher ? {} : { userId }),
  });
  return submissions.map(serialize);
};
