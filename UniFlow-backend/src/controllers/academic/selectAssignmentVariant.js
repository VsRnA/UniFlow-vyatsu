import { assertStudent, getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments, rAcademicVariants } from '#repos';

export default async ({ params, payload, context }) => {
  const assignment = await rAcademicAssignments.get(Number(params.assignmentId));
  assertStudent(await getGroupRole({ groupCode: assignment.groupCode, userId: context.user.id }));
  return rAcademicVariants.select({
    assignmentId: assignment.id,
    variantId: payload.variantId,
  });
};
