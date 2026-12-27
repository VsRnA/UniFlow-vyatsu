import serialize from './serialize.js';
import { ForbiddenError, NotFoundError, ValidationError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rSubmissions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const submission = await rSubmissions.get(payload.submissionId);
  if (!submission) throw new NotFoundError('Сдача не найдена');
  if (submission.assignment.course.teacherUserId !== userId) throw new ForbiddenError('Нет доступа к сдаче');
  if (!['returned', 'accepted', 'rejected'].includes(payload.state)) throw new ForbiddenError('Недопустимый статус проверки');
  if (payload.revisionDueAt && (payload.state !== 'returned' || !submission.assignment.allowResubmission
    || !(Date.parse(payload.revisionDueAt) > Date.now()))) {
    throw new ValidationError('Проверьте разрешение и срок повторной сдачи');
  }
  const updated = await rSubmissions.update(submission.id, {
    state: payload.state,
    feedback: payload.feedback || null,
    reviewedAt: new Date(),
    revisionDueAt: payload.state === 'returned' ? payload.revisionDueAt || null : null,
  });
  return serialize(updated);
};
