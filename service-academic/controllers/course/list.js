import listCourses from './srv/list.js';

export default ({ payload, context }) => listCourses({ groupCode: payload.groupCode, context });
