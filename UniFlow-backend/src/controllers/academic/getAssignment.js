import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments } from '#repos';

export default async ({ params, context }) => {
  const assignment = await rAcademicAssignments.get(Number(params.assignmentId));
  await getGroupRole({ groupCode: assignment.groupCode, userId: context.user.id });
  const { groupCode, ...publicAssignment } = assignment;
  return publicAssignment;
};
