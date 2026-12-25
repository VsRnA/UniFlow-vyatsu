import nats from '#infrastructure/nats.js';

export default async ({ dataset, sourceVersion, scope, records, idempotencyKey }) => nats.request(
  'integration.imports.v1.create',
  { payload: { dataset, sourceVersion, scope, records, idempotencyKey } },
  { timeout: 30000 },
);
