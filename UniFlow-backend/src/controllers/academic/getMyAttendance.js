import { getGroupRole } from '#services/groupAccess.js';
import { rAcademicAttendance } from '#repos';

export default async ({ params, context }) => {
  const sessionId = Number(params.sessionId);
  const session = await rAcademicAttendance.getContext({ sessionId });
  await getGroupRole({ groupCode: session.groupCode, userId: context.user.id });
  return rAcademicAttendance.getMine({ sessionId });
};
