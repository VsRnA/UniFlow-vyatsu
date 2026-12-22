import { assertTeacher, getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments, rAcademicGrades } from '#repos';

export default async ({ params, context }) => {
  const assignment = await rAcademicAssignments.get(Number(params.assignmentId));
  const role = await getGroupRole({ groupCode: assignment.groupCode, userId: context.user.id });
  assertTeacher(role);
  return rAcademicGrades.list({ assignmentId: assignment.id });
};
