import listMaterials from './srv/list.js';

export default ({ payload }) => listMaterials({ courseId: payload.courseId });
