import nats from '#infrastructure/nats.js';

export default async (query) => nats.request('university.announcements.v1.list', {
  payload: {
    limit: query.limit,
    beforeId: query.beforeId,
  },
}, { timeout: 5000 });
