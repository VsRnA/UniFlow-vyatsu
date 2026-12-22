import listGrades from './srv/list.js';

export default ({ payload, context }) => listGrades({ payload, context });
