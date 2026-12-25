import nats from '#infrastructure/nats.js';

export default async (payload) => nats.request('integration.attendance.v1.formatExport', {
  payload,
}, { timeout: 10000 });
