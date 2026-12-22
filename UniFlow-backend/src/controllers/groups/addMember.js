import addMember from './srv/addMember.js';

export default ({ params, payload, context }) => addMember({
  groupId: Number(params.groupId),
  userId: payload.userId,
  role: payload.role,
  actor: context.user,
});
