import isExam from '../lib/isExam.js';
import { rSchedules, rScheduleRoomOverrides } from '#repositories';
import config from '#config';
import assertValidDateRange from '#services/assertValidDateRange.js';
import getDateInTimeZone from '#services/getDateInTimeZone.js';
import serializeSchedules from '#services/serializeSchedules.js';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import scheduleEntryKey from '#services/scheduleEntryKey.js';

export default async (query) => {
  if (query.teacherUserId !== undefined) assertServiceUser(query.context);
  const today = getDateInTimeZone({ timeZone: config.APP_TIMEZONE });
  const from = query.from || today;
  const to = query.to || today;
  assertValidDateRange(from, to);

  const schedules = await rSchedules.list({
    groupCode: query.groupCode,
    teacherUserId: query.teacherUserId,
    from,
    to,
  });
  const records = schedules
    .filter((schedule) => query.kind !== 'exam' || isExam(schedule.lessonType))
    .map((schedule) => schedule.toJSON());
  const overrides = await rScheduleRoomOverrides.listByKeys(records.map(scheduleEntryKey));
  const rooms = new Map(overrides.map((override) => [override.entryKey, override.room]));
  return serializeSchedules(records.map((record) => ({
    ...record,
    originalRoom: record.room,
    roomChanged: rooms.has(scheduleEntryKey(record)) && rooms.get(scheduleEntryKey(record)) !== record.room,
    room: rooms.get(scheduleEntryKey(record)) ?? record.room,
  })));
};
