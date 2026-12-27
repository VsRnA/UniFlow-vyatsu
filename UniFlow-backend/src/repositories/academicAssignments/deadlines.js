import nats from '#infrastructure/nats.js';

export default (afterId) => nats.request('academic.assignments.v1.deadlines', {
  payload: {
    afterId,
  },
}, {
  timeout: 10000,
});
