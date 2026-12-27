import nats from '#infrastructure/nats.js';

export default async (payload) => nats.request('academic.assignments.v1.update', {
  payload,
}, {
  timeout: 5000,
});
