import { roomNotice } from '#services/scheduleNotice.js';
import { ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rScheduleRoomOverrides, rSchedules } from '#repositories';
import scheduleEntryKey from '#services/scheduleEntryKey.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const schedule = await rSchedules.get(payload.scheduleId);
  if (!schedule) throw new NotFoundError('Занятие не найдено');
  if (schedule.teacherUserId !== userId) throw new ForbiddenError('Аудиторию может изменить только назначенный преподаватель');
  const entryKey = scheduleEntryKey(schedule.toJSON());
  const [previous] = await rScheduleRoomOverrides.listByKeys([entryKey]);
  const override = await rScheduleRoomOverrides.upsert({
    entryKey,
    groupCode: schedule.groupCode,
    scheduleDate: schedule.date,
    startsAt: schedule.startsAt,
    subject: schedule.subject,
    subgroup: schedule.subgroup,
    room: payload.room,
    changedByUserId: userId,
  });
  if ((previous?.room ?? schedule.room) !== override.room) await roomNotice(schedule, override.room, userId);
  return {
    scheduleId: schedule.id,
    room: override.room,
    source: override.source,
    changedByUserId: override.changedByUserId,
    changedAt: override.updatedAt,
  };
};
