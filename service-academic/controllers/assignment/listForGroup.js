import listForGroup from './srv/listForGroup.js';

export default ({ payload, context }) => listForGroup({
  groupCode: payload.groupCode,
  teacher: payload.teacher,
  context,
});
