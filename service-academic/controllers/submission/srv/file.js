import { ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rSubmissions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const submission = await rSubmissions.get(payload.submissionId);
  if (!submission?.assignment?.course?.isActive) throw new NotFoundError('Сдача не найдена');
  if (submission.userId !== userId && submission.assignment.course.teacherUserId !== userId) {
    throw new ForbiddenError('Нет доступа к файлу');
  }
  const file = payload.fileIndex ? submission.attachments?.[payload.fileIndex - 1] : submission;
  if (!file) throw new NotFoundError('Файл не найден');
  return {
    groupCode: submission.assignment.course.groupCode,
    objectKey: file.objectKey,
    fileName: file.fileName,
    contentType: file.contentType,
  };
};
