import { assertTeacher, getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments, rAcademicVariants } from '#repos';

export default async ({ params, payload, context }) => {
  const assignment = await rAcademicAssignments.get(Number(params.assignmentId));
  const role = await getGroupRole({ groupCode: assignment.groupCode, userId: context.user.id });
  assertTeacher(role);
  return rAcademicVariants.create({
    assignmentId: assignment.id,
    label: payload.label.trim(),
    capacity: payload.capacity,
  });
};
