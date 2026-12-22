import createGroup from '#controllers/groups/create.js';
import listGroups from '#controllers/groups/list.js';
import addMember from '#controllers/groups/addMember.js';
import listMembers from '#controllers/groups/listMembers.js';
import removeMember from '#controllers/groups/removeMember.js';

export default [{
  verb: 'get',
  path: '/groups/v1',
  handler: listGroups,
}, {
  verb: 'post',
  path: '/groups/v1',
  handler: createGroup,
  statusCode: 201,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/groups/v1/:groupId/members',
  handler: listMembers,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/groups/v1/:groupId/members',
  handler: addMember,
  authedOnly: true,
}, {
  verb: 'delete',
  path: '/groups/v1/:groupId/members/:userId',
  handler: removeMember,
  authedOnly: true,
}];
