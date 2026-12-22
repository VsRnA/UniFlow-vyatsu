import { rAcademicAttendance } from '#repos';

export default async ({ params, payload }) => rAcademicAttendance.correct({
  sessionId: Number(params.sessionId),
  userId: Number(params.userId),
  state: payload.state,
  reason: payload.reason,
});
