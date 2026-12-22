import { rAcademicAttendance } from '#repos';

export default async ({ params, payload }) => rAcademicAttendance.open({
  scheduleId: Number(params.scheduleId),
  opensAt: payload.opensAt,
  closesAt: payload.closesAt,
});
