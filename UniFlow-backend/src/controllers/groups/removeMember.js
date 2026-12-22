import removeMember from './srv/removeMember.js';

export default ({ params, context }) => removeMember({
  groupId: Number(params.groupId),
  userId: Number(params.userId),
  actor: context.user,
});
