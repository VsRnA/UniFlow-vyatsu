import nats from '#infrastructure/nats.js';

export default async (data) => nats.request('academic.schedule.v1.clearRoomOverride', { payload: data }, { timeout: 5000 });
