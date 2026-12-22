import review from './srv/review.js';

export default ({ payload, context }) => review({ payload, context });
