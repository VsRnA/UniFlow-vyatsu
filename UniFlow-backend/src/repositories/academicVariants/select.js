import nats from '#infrastructure/nats.js';

export default async (data) => nats.request('academic.assignmentVariants.v1.select', {
  payload: data,
}, { timeout: 5000 });
