import dashboard from './srv/dashboard.js';

export default ({ payload, context }) => dashboard({
  groupCode: payload.groupCode,
  teacher: payload.teacher,
  context,
});
