import nats from '#infrastructure/nats.js';

export default async (data) => nats.request('academic.submissions.v1.review', {
  payload: data,
}, { timeout: 5000 });
