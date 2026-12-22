import { ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAssignments, rGradeRecords } from '#repositories';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const assignment = await rAssignments.get(payload.assignmentId);
  if (!assignment) throw new NotFoundError('Задание не найдено');

  if (payload.userId !== undefined && payload.userId !== userId) {
    assertCourseTeacher(assignment.course, userId);
  }
  if (payload.userId === undefined) assertCourseTeacher(assignment.course, userId);
  if (assignment.state !== 'published' && assignment.course.teacherUserId !== userId) {
    throw new ForbiddenError('Оценки чернового задания недоступны');
  }

  const records = await rGradeRecords.list({
    assignmentId: assignment.id,
    userId: payload.userId ?? userId,
  });
  return records.map((record) => ({
    id: record.id,
    assignmentId: record.assignmentId,
    userId: record.userId,
    resultType: record.resultType,
    score: record.score === null ? null : Number(record.score),
    outcome: record.outcome,
    comment: record.comment,
    gradedByUserId: record.gradedByUserId,
    createdAt: record.createdAt,
  }));
};
