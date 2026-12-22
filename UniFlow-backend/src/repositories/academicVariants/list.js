import nats from '#infrastructure/nats.js';

export default async (assignmentId) => nats.request('academic.assignmentVariants.v1.list', {
  payload: { assignmentId },
}, { timeout: 5000 });
