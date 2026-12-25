import nats from '#infrastructure/nats.js';

export default (options) => nats.request(
  'academic.schedule.v1.listGroups',
  { payload: {} },
  { timeout: options?.timeout ?? 5000 },
);
