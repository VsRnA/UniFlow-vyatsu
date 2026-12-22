import { ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rCourses, rSubmissions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const submission = await rSubmissions.get(payload.submissionId);
  if (!submission) throw new NotFoundError('Сдача не найдена');
  if (submission.assignment.course.teacherUserId !== userId) throw new ForbiddenError('Нет доступа к сдаче');
  if (!['returned', 'accepted', 'rejected'].includes(payload.state)) throw new ForbiddenError('Недопустимый статус проверки');
  const updated = await rSubmissions.update(submission.id, { state: payload.state });
  return {
    id: updated.id,
    assignmentId: updated.assignmentId,
    userId: updated.userId,
    attemptNumber: updated.attemptNumber,
    fileName: updated.fileName,
    contentType: updated.contentType,
    fileSize: Number(updated.fileSize),
    state: updated.state,
    submittedAt: updated.submittedAt,
  };
};
