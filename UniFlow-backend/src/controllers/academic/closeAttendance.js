import { assertTeacher, getGroupRole } from '#services/groupAccess.js';
import { rAcademicAttendance } from '#repos';

export default async ({ params, context }) => {
  const sessionId = Number(params.sessionId);
  const { groupCode } = await rAcademicAttendance.getContext({ sessionId });
  assertTeacher(await getGroupRole({ groupCode, userId: context.user.id }));
  return rAcademicAttendance.close({ sessionId });
};
