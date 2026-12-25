import nats from '#infrastructure/nats.js';

export default async (payload, options) => nats.request('backend.identities.v1.claim', {
  payload,
  context: options?.context,
}, { timeout: 5000 });
