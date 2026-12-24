import listVariants from './srv/list.js';

export default ({ payload, context }) => listVariants({ assignmentId: payload.assignmentId, context });
