import nats from '#infrastructure/nats.js';

export default async (data) => nats.request('academic.attendance.v1.open', { payload: data }, { timeout: 5000 });
