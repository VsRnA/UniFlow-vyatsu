import { Transaction } from 'sequelize';
import { sequelize } from '#db';
import { rSchedules } from '#repositories';
import { ValidationError } from '#errors';
import assertValidDateRange from '../lib/assertValidDateRange.js';
import serializeSchedules from '#services/serializeSchedules.js';

export default async ({ groupCode, from, to, lessons }) => {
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

  const schedules = await sequelize.transaction({
    isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE,
  }, async (transaction) => {
    const options = { sequelizeOptions: { transaction } };
    const range = { groupCode, from, to };

    await rSchedules.deleteRange(range, options);
    if (!lessons.length) return [];

    const records = lessons.map((lesson) => ({ ...lesson, groupCode }));
    return rSchedules.bulkCreate(records, options);
  });

  return serializeSchedules(schedules);
};
