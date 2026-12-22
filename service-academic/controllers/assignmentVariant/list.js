import listVariants from './srv/list.js';

export default ({ payload }) => listVariants({ assignmentId: payload.assignmentId });
