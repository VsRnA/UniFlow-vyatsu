import list from './srv/list.js';

export default ({ payload, context }) => list({
  groupCode: payload.groupCode,
  teacherUserId: payload.teacherUserId,
  kind: payload.kind,
  from: payload.from,
  to: payload.to,
  context,
});
