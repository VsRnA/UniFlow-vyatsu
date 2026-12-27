import { scheduleNotice, timetableSignature } from '#services/scheduleNotice.js';
import { Transaction } from 'sequelize';
import { sequelize } from '#db';
import scheduleEntryKey from '#services/scheduleEntryKey.js';
import { rSchedules, rAttendanceSessions } from '#repositories';
import { ValidationError } from '#errors';
import assertValidDateRange from '#services/assertValidDateRange.js';
import serializeSchedules from '#services/serializeSchedules.js';

export default async ({ groupCode, from, to, lessons, fromParser = false }) => {
  assertValidDateRange(from, to);

  const hasInvalidLesson = lessons.some((lesson) => (
    lesson.date < from
    || lesson.date > to
    || lesson.startsAt >= lesson.endsAt
  ));
  if (hasInvalidLesson) {
    throw new ValidationError(
      'Занятие выходит за диапазон дат или имеет неверное время',
    );
  }

  let changed = false;
  const schedules = await sequelize.transaction({
    isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE,
  }, async (transaction) => {
    const options = { sequelizeOptions: { transaction } };
    const range = { groupCode, from, to };

    const existing = await rSchedules.list(range, {
      sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE },
    });
    if (fromParser && existing.some((entry) => entry.sourceId === 'vyatsu')) {
      return existing;
    }

    const before = timetableSignature(existing);
    // Удаление занятия каскадно удаляет журнал. Сохраняем занятия с открытой или закрытой сессией.
    const sessions = await rAttendanceSessions.listForSchedules({
      scheduleIds: existing.map((entry) => entry.id),
    }, options);
    const protectedIds = new Set(sessions.map((session) => session.scheduleId));
    const retained = existing.filter((entry) => protectedIds.has(entry.id));
    const records = lessons.map((lesson) => ({ ...lesson, groupCode }));
    for (const entry of retained) {
      const key = scheduleEntryKey(entry);
      const index = records.findIndex((record) => scheduleEntryKey(record) === key
        && (record.teacherUserId ?? null) === entry.teacherUserId);
      if (index < 0) throw new ValidationError('Нельзя заменить занятие с журналом посещаемости');
      const { lessonType } = records[index];
      if (lessonType && entry.lessonType !== lessonType) {
        await rSchedules.updateType({ entry, lessonType }, options);
      }
      records.splice(index, 1);
    }
    await rSchedules.deleteRange({ ...range, excludeIds: [...protectedIds] }, options);
    const created = records.length ? await rSchedules.bulkCreate(records, options) : [];
    const updated = [...retained, ...created];
    changed = before !== timetableSignature(updated);
    return updated;
  });

  if (changed) {
    await scheduleNotice({ groupCode, body: `Изменилось расписание группы ${groupCode} за период ${from} — ${to}` });
  }
  return serializeSchedules(schedules);
};
