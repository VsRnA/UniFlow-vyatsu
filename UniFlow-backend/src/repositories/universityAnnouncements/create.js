import nats from '#infrastructure/nats.js';

export default async (data) => nats.request('university.announcements.v1.create', {
  payload: data,
}, { timeout: 5000 });
