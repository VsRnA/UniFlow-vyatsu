import { assertStudent, assertTeacher, getGroupRole } from '#services/groupAccess.js';
import { rAcademicAssignments, rAcademicGrades } from '#repos';

export default async ({ params, payload, context }) => {
  const assignment = await rAcademicAssignments.get(Number(params.assignmentId));
  const role = await getGroupRole({ groupCode: assignment.groupCode, userId: context.user.id });
  assertTeacher(role);
  assertStudent(await getGroupRole({ groupCode: assignment.groupCode, userId: payload.userId }));
  return rAcademicGrades.create({
    assignmentId: assignment.id,
    userId: payload.userId,
    resultType: payload.resultType,
    score: payload.score,
    outcome: payload.outcome,
    comment: payload.comment,
  });
};
