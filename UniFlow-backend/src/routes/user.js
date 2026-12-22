import createUser from '#controllers/user/create.js';
import createSession from '#controllers/user/createSession.js';
import getMyGroups from '#controllers/user/getMyGroups.js';
import selectGroup from '#controllers/user/selectGroup.js';
import getMe from '#controllers/user/getMe.js';

export default [{
  verb: 'post',
  path: '/users/v1',
  handler: createUser,
}, {
  verb: 'post',
  path: '/users/v1/session',
  handler: createSession,
}, {
  verb: 'get',
  path: '/users/v1/me',
  handler: getMe,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/users/v1/me/groups',
  handler: getMyGroups,
  authedOnly: true,
}, {
  verb: 'put',
  path: '/users/v1/me/selected-group',
  handler: selectGroup,
  authedOnly: true,
}];
