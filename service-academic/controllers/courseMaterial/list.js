import listMaterials from './srv/list.js';

export default ({ payload, context }) => listMaterials({ courseId: payload.courseId, context });
