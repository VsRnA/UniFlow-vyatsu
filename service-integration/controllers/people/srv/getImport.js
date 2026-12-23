import { rImports } from '#repositories';
import { notFound } from '#lib/errors.js';

export default async (id) => {
  const importRun = await rImports.findById({ id, clientId: 'vyatsu' });
  if (!importRun) throw notFound();

  return {
    id: importRun.id,
    dataset: importRun.dataset,
    sourceVersion: importRun.sourceVersion,
    status: importRun.status,
    receivedCount: importRun.receivedCount,
    acceptedCount: importRun.acceptedCount,
    rejectedCount: importRun.rejectedCount,
    items: importRun.result?.items || [],
    ...(importRun.result?.errorCode ? { errorCode: importRun.result.errorCode } : {}),
    createdAt: importRun.createdAt,
    updatedAt: importRun.updatedAt,
  };
};
