import selectUserGroup from './srv/selectGroup.js';

export default ({ payload, context }) => selectUserGroup({
  userId: context.user.id,
  groupId: payload.groupId,
});
