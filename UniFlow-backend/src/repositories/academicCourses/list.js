import nats from '#infrastructure/nats.js';

export default async (groupCode) => nats.request('academic.courses.v1.list', {
  payload: { groupCode },
}, { timeout: 5000 });
