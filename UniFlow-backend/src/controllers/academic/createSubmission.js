import { randomUUID } from 'node:crypto';
import path from 'node:path';
import storage from '#infrastructure/storage.js';
import { assertStudent, getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments, rAcademicSubmissions } from '#repos';
import validateDocumentUpload from '#services/validateDocumentUpload.js';

export default async ({ params, file, context }) => {
  const metadata = validateDocumentUpload(file);

  const assignment = await rAcademicAssignments.get(Number(params.assignmentId));
  const role = await getGroupRole({ groupCode: assignment.groupCode, userId: context.user.id });
  assertStudent(role);

  const key = `submissions/${assignment.id}/${context.user.id}/${randomUUID()}${path.extname(metadata.fileName).toLowerCase()}`;
  await storage.upload(file.buffer, key, {
    contentType: metadata.contentType,
    metadata: { originalName: encodeURIComponent(metadata.fileName) },
  });

  try {
    return await rAcademicSubmissions.create({
      assignmentId: assignment.id,
      objectKey: key,
      fileName: metadata.fileName,
      contentType: metadata.contentType,
      fileSize: file.size,
    });
  } catch (error) {
    await storage.delete(key);
    throw error;
  }
};
