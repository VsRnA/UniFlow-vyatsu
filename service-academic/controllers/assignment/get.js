import getAssignment from './srv/get.js';

export default ({ payload, context }) => getAssignment({ id: payload.id, context });
