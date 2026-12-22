import getMine from './srv/getMine.js';

export default ({ payload, context }) => getMine({ payload, context });
