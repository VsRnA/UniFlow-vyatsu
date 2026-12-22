import db from '#db';

export default async ({ entryKey, groupCode, scheduleDate, startsAt, subject, subgroup, room, changedByUserId }, options) => {
  const queryOptions = options?.sequelizeOptions || {};
  const transaction = queryOptions.transaction;
  const override = await db.ScheduleRoomOverride.findOne({ where: { entryKey }, transaction, lock: transaction?.LOCK?.UPDATE });
  if (override) {
    return override.update({ room, source: 'teacher', changedByUserId }, { transaction });
  }
  return db.ScheduleRoomOverride.create({
    entryKey, groupCode, scheduleDate, startsAt, subject, subgroup: subgroup || '',
    room, source: 'teacher', changedByUserId,
  }, queryOptions);
};
