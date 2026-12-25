import nats from '#infrastructure/nats.js';

export default async () => nats.request('integration.templates.v1.getObject', {}, { timeout: 10000 });
