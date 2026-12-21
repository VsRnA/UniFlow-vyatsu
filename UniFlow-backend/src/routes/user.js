import createUser from '#controllers/user/create.js';

export default [{
  verb: 'post',
  path: '/user/v1',
  handler: createUser,
}];
