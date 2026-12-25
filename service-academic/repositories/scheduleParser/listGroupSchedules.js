import nats from '#nats';

export default async (query, options) => nats.request(
  'scheduleParser.v1.listGroupSchedules',
  { payload: query },
  options,
);
