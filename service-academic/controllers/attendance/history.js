import history from './srv/history.js';

export default ({ payload, context }) => history({ payload, context });
