import claim from './srv/claim.js';

export default ({ payload, context }) => claim({ payload, context });
