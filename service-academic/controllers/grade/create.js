import createGrade from './srv/create.js';

export default ({ payload, context }) => createGrade({ payload, context });
