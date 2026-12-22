import nats from '#infrastructure/nats.js';

export default async (courseId) => nats.request('academic.courseMaterials.v1.list', {
  payload: { courseId },
}, { timeout: 5000 });
