import nats from '#infrastructure/nats.js';

export default async ({ objectKey, idempotencyKey }) => nats.request('integration.imports.v1.importExcel', {
  payload: { objectKey, idempotencyKey },
}, { timeout: 30000 });
