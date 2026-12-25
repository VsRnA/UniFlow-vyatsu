import nats from '#infrastructure/nats.js';

export default async () => nats.request('integration.templates.v1.get', {}, { timeout: 5000 });
