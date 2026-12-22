import createCourse from './srv/create.js';

export default ({ payload, context }) => createCourse({
  groupCode: payload.groupCode,
  name: payload.name,
  termCode: payload.termCode,
  context,
});
