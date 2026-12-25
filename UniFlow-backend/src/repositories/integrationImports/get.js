import nats from '#infrastructure/nats.js';

export default async (id) => nats.request('integration.imports.v1.get', {
  payload: { id },
}, { timeout: 5000 });
