import { assertStudent, getGroupRole } from '#services/groupAccess.js';
import { rAcademicAttendance } from '#repos';

export default async ({ params, payload, context }) => {
  const sessionId = Number(params.sessionId);
  const session = await rAcademicAttendance.getContext({ sessionId });
  const role = await getGroupRole({ groupCode: session.groupCode, userId: context.user.id });
  assertStudent(role);
  return rAcademicAttendance.claim({ sessionId, token: payload.token });
};
