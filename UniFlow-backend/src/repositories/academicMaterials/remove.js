import nats from '#infrastructure/nats.js';

export default async (payload) => nats.request('academic.courseMaterials.v1.remove', {
  payload,
}, {
  timeout: 5000,
});
