import { ConflictError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAssignments, rSubmissions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const assignment = await rAssignments.get(payload.assignmentId);
  if (!assignment) throw new NotFoundError('Задание не найдено');
  if (assignment.state !== 'published') throw new ConflictError('Задание закрыто для сдачи');
  if (new Date() > new Date(assignment.dueAt)) throw new ConflictError('Срок сдачи задания истёк');
  const prior = await rSubmissions.list({ assignmentId: assignment.id, userId });
  if (prior.length && !assignment.allowResubmission) throw new ConflictError('Повторная сдача запрещена');
  const attemptNumber = (prior[0]?.attemptNumber || 0) + 1;
  const submission = await rSubmissions.create({
    assignmentId: assignment.id,
    userId,
    attemptNumber,
    objectKey: payload.objectKey,
    fileName: payload.fileName,
    contentType: payload.contentType,
    fileSize: payload.fileSize,
    state: 'submitted',
    expiresAt: payload.expiresAt ?? null,
    submittedAt: new Date(),
  });
  return serializeSubmission(submission);
};

function serializeSubmission(submission) {
  return {
    id: submission.id,
    assignmentId: submission.assignmentId,
    userId: submission.userId,
    attemptNumber: submission.attemptNumber,
    fileName: submission.fileName,
    contentType: submission.contentType,
    fileSize: Number(submission.fileSize),
    state: submission.state,
    submittedAt: submission.submittedAt,
  };
}
