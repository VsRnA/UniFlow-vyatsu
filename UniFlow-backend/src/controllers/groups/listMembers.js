import listMembers from './srv/listMembers.js';

export default ({ params, context }) => listMembers({
  groupId: Number(params.groupId),
  actor: context.user,
});
