import { isUtf8 } from 'node:buffer';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { ValidationError } from '#errors';
import storage from '#infrastructure/storage.js';
import { assertStudent, getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments, rAcademicSubmissions } from '#repos';
import validateDocumentUpload from '#services/validateDocumentUpload.js';

function document(file) {
  const fileName = path.basename(file.originalname.replaceAll('\\', '/'));
  if (fileName.length > 255) throw new ValidationError('Имя файла длиннее 255 символов');
  if (!/\.sql$/i.test(fileName)) return validateDocumentUpload(file);
  if (!file.size || file.buffer.includes(0) || !isUtf8(file.buffer)) {
    throw new ValidationError('Ожидается текстовый SQL-файл в UTF-8');
  }
  return { fileName, contentType: 'text/plain' };
}

export default async ({ params, files = [], payload = {}, context }) => {
  const assignmentId = Number(params.assignmentId);
  if (!Number.isSafeInteger(assignmentId) || assignmentId < 1) throw new ValidationError('Неверный номер задания');
  if (!files.length || files.reduce((total, file) => total + file.size, 0) > 10485760) {
    throw new ValidationError('Прикрепите от 1 до 5 файлов общим размером до 10 МБ');
  }
  const { comment = '' } = payload;
  if (typeof comment !== 'string' || comment.length > 2000 || comment.includes('\0')
    || Object.keys(payload).some((key) => key !== 'comment')) throw new ValidationError('Некорректный комментарий');
  const assignment = await rAcademicAssignments.get(assignmentId);
  assertStudent(await getGroupRole({ groupCode: assignment.groupCode, userId: context.user.id }));
  const documents = files.map((file) => {
    const metadata = document(file);
    const extension = path.extname(metadata.fileName).toLowerCase();
    const objectKey = `submissions/${assignment.id}/${context.user.id}/${randomUUID()}${extension}`;
    return { ...metadata, objectKey, fileSize: file.size };
  });
  const uploaded = [];
  try {
    for (const [index, item] of documents.entries()) {
      await storage.upload(files[index].buffer, item.objectKey, {
        contentType: item.contentType,
        metadata: { originalName: encodeURIComponent(item.fileName) },
      });
      uploaded.push(item.objectKey);
    }
    const [primary, ...attachments] = documents;
    return await rAcademicSubmissions.create({ assignmentId, ...primary, attachments, comment: comment.trim() });
  } catch (error) {
    await Promise.allSettled(uploaded.map((key) => storage.delete(key)));
    throw error;
  }
};
