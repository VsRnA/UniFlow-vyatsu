import { rAcademicScheduleRoomOverrides } from '#repos';

export default async ({ params }) => rAcademicScheduleRoomOverrides.clear({
  scheduleId: Number(params.scheduleId),
});
