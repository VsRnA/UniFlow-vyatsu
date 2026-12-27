import nats from '#infrastructure/nats.js';

export default (query, options) => nats.request('academic.courses.v1.dashboard', {
  payload: { groupCode: query.groupCode, teacher: query.teacher },
}, { timeout: options?.timeout ?? 5000 });
