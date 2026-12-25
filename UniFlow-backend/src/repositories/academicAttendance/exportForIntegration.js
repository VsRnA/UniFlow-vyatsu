import nats from '#infrastructure/nats.js';

export default async (query, options) => nats.request('academic.integration.v1.exportAttendance', {
  payload: query,
  context: options?.context,
}, { timeout: 10000 });
