import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments, rAcademicVariants } from '#repos';

export default async ({ params, context }) => {
  const assignment = await rAcademicAssignments.get(Number(params.assignmentId));
  await getGroupRole({ groupCode: assignment.groupCode, userId: context.user.id });
  return rAcademicVariants.list(assignment.id);
};
