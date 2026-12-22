import nats from '#infrastructure/nats.js';

export default async (query) => nats.request('academic.grades.v1.list', {
  payload: query,
}, { timeout: 5000 });
