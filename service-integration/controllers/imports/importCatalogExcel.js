import { createHmac } from 'node:crypto';
import importDataset from './importBatch.js';
import parseCatalogWorkbook from './parseCatalogWorkbook.js';
import config from '#config';
import { invalidRequest } from '#lib/errors.js';

export default async ({ payload, headers, context }) => {
  const idempotencyKey = headers['idempotency-key'];
  if (typeof idempotencyKey !== 'string' || idempotencyKey.length < 8 || idempotencyKey.length > 128) {
    throw invalidRequest('Idempotency-Key должен содержать от 8 до 128 символов');
  }

  const batches = await parseCatalogWorkbook(payload);
  const datasets = [];
  for (const batch of batches) {
    const datasetIdempotencyKey = createHmac('sha256', config.INTEGRATION_API_TOKEN)
      .update(`${idempotencyKey}:${batch.dataset}`)
      .digest('hex');
    const result = await importDataset({
      payload: batch,
      headers: { 'idempotency-key': datasetIdempotencyKey },
      context,
    });
    datasets.push(result);
  }

  return {
    sourceVersion: batches[0].sourceVersion,
    status: 'completed',
    datasets,
  };
};
