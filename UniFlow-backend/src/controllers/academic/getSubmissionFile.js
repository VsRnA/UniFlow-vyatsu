import storage from '#infrastructure/storage.js';
import { rAcademicSubmissions } from '#repos';

export default async ({ params }) => {
  const file = await rAcademicSubmissions.getFile({ submissionId: Number(params.submissionId) });
  const signed = await storage.getSignedDownloadUrl(file.objectKey, 300);
  return {
    url: signed.url,
    expiresIn: signed.expiresIn,
    fileName: file.fileName,
    contentType: file.contentType,
  };
};
