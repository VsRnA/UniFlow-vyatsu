import nats from '#infrastructure/nats.js';

export default (query) => nats.request('academic.attendance.v1.history', {
  payload: { groupCode: query.groupCode, teaching: query.teaching },
}, { timeout: 5000 });
