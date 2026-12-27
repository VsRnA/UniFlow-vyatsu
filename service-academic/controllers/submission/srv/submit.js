import db, { sequelize } from '#db';
import { ConflictError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAssignments, rSubmissions, rAssignmentVariants, rVariantSelections } from '#repositories';
import serialize from './serialize.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  return sequelize.transaction(async (transaction) => {
    const options = { sequelizeOptions: { transaction } };
    const assignment = await rAssignments.get(payload.assignmentId, {
      sequelizeOptions: { transaction, lock: { level: transaction.LOCK.UPDATE, of: db.Assignment } },
    });
    if (!assignment) throw new NotFoundError('Задание не найдено');
    if (assignment.state !== 'published') throw new ConflictError('Задание закрыто для сдачи');
    const filter = { assignmentId: assignment.id, userId };
    const [prior] = await rSubmissions.list(filter, options);
    if (prior && !assignment.allowResubmission) throw new ConflictError('Повторная сдача запрещена');
    const deadline = prior?.state === 'returned' && prior.revisionDueAt ? prior.revisionDueAt : assignment.dueAt;
    if (new Date() >= new Date(deadline)) throw new ConflictError('Срок сдачи задания истёк');
    const variants = await rAssignmentVariants.list(assignment.id, options);
    if (variants.length && !await rVariantSelections.find(filter, options)) {
      throw new ConflictError('Сначала выберите вариант задания');
    }
    const submission = await rSubmissions.create({
      ...filter,
      attemptNumber: (prior?.attemptNumber || 0) + 1,
      objectKey: payload.objectKey,
      fileName: payload.fileName,
      contentType: payload.contentType,
      fileSize: payload.fileSize,
      attachments: payload.attachments || [],
      comment: payload.comment || null,
      state: 'submitted',
      expiresAt: payload.expiresAt ?? null,
      submittedAt: new Date(),
    }, options);
    return serialize(submission);
  });
};
