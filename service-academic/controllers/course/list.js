import listCourses from './srv/list.js';

export default ({ payload }) => listCourses({ groupCode: payload.groupCode });
