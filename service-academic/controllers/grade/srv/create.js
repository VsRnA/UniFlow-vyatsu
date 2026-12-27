import { ValidationError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAssignments, rGradeRecords } from '#repositories';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const assignment = await rAssignments.get(payload.assignmentId);
  if (!assignment) throw new NotFoundError('Задание не найдено');
  assertCourseTeacher(assignment.course, userId);

  if (payload.resultType === 'score' && (payload.score === undefined || payload.outcome !== undefined)) {
    throw new ValidationError('Для результата score укажите только score');
  }
  if (payload.resultType === 'score' && payload.score > (assignment.details?.maximum ?? 100)) {
    throw new ValidationError('Превышен максимальный балл задания');
  }
  if (payload.resultType === 'pass_fail' && (payload.outcome === undefined || payload.score !== undefined)) {
    throw new ValidationError('Для результата pass_fail укажите только outcome');
  }

  const record = await rGradeRecords.create({
    assignmentId: assignment.id,
    userId: payload.userId,
    resultType: payload.resultType,
    score: payload.resultType === 'score' ? payload.score : null,
    outcome: payload.resultType === 'pass_fail' ? payload.outcome : null,
    comment: payload.comment ?? null,
    gradedByUserId: userId,
  });
  return {
    id: record.id,
    assignmentId: record.assignmentId,
    userId: record.userId,
    resultType: record.resultType,
    score: record.score === null ? null : Number(record.score),
    outcome: record.outcome,
    comment: record.comment,
    gradedByUserId: userId,
    createdAt: record.createdAt,
  };
};
