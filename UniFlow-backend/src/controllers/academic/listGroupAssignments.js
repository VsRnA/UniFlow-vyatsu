import listGroupAssignments from './srv/listGroupAssignments.js';

export default ({ query, context }) => listGroupAssignments({
  groupCode: query.groupCode,
  userId: context.user.id,
});
