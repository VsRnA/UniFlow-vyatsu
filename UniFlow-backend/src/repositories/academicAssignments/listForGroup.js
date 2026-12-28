import nats from '#infrastructure/nats.js';

export default (query, options) => nats.request('academic.assignments.v1.listForGroup', {
  payload: {
    groupCode: query.groupCode,
    teacher: query.teacher,
  },
}, {
  timeout: options?.timeout ?? 5000,
});
