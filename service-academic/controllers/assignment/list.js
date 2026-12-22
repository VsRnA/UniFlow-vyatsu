import listAssignments from './srv/list.js';

export default ({ payload, context }) => listAssignments({
  courseId: payload.courseId,
  includeDrafts: payload.includeDrafts,
  context,
});
