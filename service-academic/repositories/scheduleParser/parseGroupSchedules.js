import nats from '#nats';

export default async (data, options) => nats.request(
  'scheduleParser.v1.parseGroupSchedules',
  { payload: data },
  options,
);
