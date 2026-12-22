import nats from '#infrastructure/nats.js';

export default async ({ courseId, includeDrafts }) => nats.request('academic.assignments.v1.list', {
  payload: { courseId, includeDrafts },
}, { timeout: 5000 });
