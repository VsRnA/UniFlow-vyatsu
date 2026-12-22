import nats from '#infrastructure/nats.js';

export default async (data) => nats.request('academic.courseAnnouncements.v1.list', { payload: data }, { timeout: 5000 });
