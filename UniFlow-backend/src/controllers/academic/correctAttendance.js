import { assertTeacher, getGroupRole, assertStudent } from '#services/groupAccess.js';
import { rAcademicAttendance } from '#repos';

export default async ({ params, context, payload }) => {
  const sessionId = Number(params.sessionId);
  const { groupCode } = await rAcademicAttendance.getContext({ sessionId });
  assertTeacher(await getGroupRole({ groupCode, userId: context.user.id }));
  const userId = Number(params.userId);
  assertStudent(await getGroupRole({ groupCode, userId }));
  return rAcademicAttendance.correct({ sessionId, userId, state: payload.state, reason: payload.reason });
};
