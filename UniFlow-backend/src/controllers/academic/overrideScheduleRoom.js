import { rAcademicScheduleRoomOverrides } from '#repos';

export default async ({ params, payload }) => rAcademicScheduleRoomOverrides.set({
  scheduleId: Number(params.scheduleId),
  room: payload.room.trim(),
});
