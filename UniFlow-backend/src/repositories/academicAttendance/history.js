import nats from '#infrastructure/nats.js';

export default (query) => nats.request('academic.attendance.v1.history', {
  payload: {
    groupCode: query.groupCode,
    ...(query.term && { term: query.term }),
    teaching: query.teaching,
    ...(query.includeOpen && { includeOpen: true }),
  },
}, { timeout: 5000 });
