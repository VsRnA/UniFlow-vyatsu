import { roomNotice } from '#services/scheduleNotice.js';
import { ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rScheduleRoomOverrides, rSchedules } from '#repositories';
import scheduleEntryKey from '#services/scheduleEntryKey.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const schedule = await rSchedules.get(payload.scheduleId);
  if (!schedule) throw new NotFoundError('Занятие не найдено');
  if (schedule.teacherUserId !== userId) throw new ForbiddenError('Изменить аудиторию может только назначенный преподаватель');
  const key = scheduleEntryKey(schedule.toJSON());
  const [previous] = await rScheduleRoomOverrides.listByKeys([key]);
  const removed = await rScheduleRoomOverrides.remove(key);
  if (removed && previous?.room !== schedule.room) await roomNotice(schedule, schedule.room, userId);
  return { scheduleId: schedule.id, room: schedule.room };
};
