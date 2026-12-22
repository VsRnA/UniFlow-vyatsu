import nats from '#infrastructure/nats.js';

export default async (id) => nats.request('academic.courses.v1.get', {
  payload: { id },
}, { timeout: 5000 });
