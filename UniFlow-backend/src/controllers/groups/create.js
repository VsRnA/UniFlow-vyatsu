import createGroup from './srv/create.js';

export default ({ payload, context }) => createGroup({
  code: payload.code.trim(),
  name: payload.name.trim(),
  actor: context.user,
});
