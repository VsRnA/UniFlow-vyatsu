import nats from '#infrastructure/nats.js';

export default async (data) => nats.request('academic.submissions.v1.submit', {
  payload: data,
}, { timeout: 5000 });
