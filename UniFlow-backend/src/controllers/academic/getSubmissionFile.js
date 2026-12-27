import { getGroupRole } from '#services/groupAccess.js';
import storage from '#infrastructure/storage.js';
import { rAcademicSubmissions } from '#repos';

export default async ({ params, query, context }) => {
  const file = await rAcademicSubmissions.getFile({ submissionId: Number(params.submissionId), fileIndex: Number(query?.fileIndex ?? 0) });
  await getGroupRole({ groupCode: file.groupCode, userId: context.user.id });
  const signed = await storage.getSignedDownloadUrl(file.objectKey, 300);
  return {
    url: signed.url,
    expiresIn: signed.expiresIn,
    fileName: file.fileName,
    contentType: file.contentType,
  };
};
