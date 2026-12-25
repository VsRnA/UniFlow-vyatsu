import listAssignments from './srv/listAssignments.js';

export default ({ params, context }) => listAssignments({
  courseId: Number(params.courseId),
  userId: context.user.id,
});
