import nats from '#infrastructure/nats.js';

export default async () => nats.request(
  'academic.schedule.v1.getToday',
  {},
  {
    timeout: 3000,
  },
);
