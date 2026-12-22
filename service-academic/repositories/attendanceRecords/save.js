import db from '#db';

export default async ({ sessionId, userId, state, changedByUserId, reason }, options) => {
  const queryOptions = options?.sequelizeOptions || {};
  const transaction = queryOptions.transaction;
  const existing = await db.AttendanceRecord.findOne({
    where: { sessionId, userId },
    transaction,
    lock: transaction?.LOCK?.UPDATE,
  });
  const previousState = existing?.state ?? null;
  const record = existing
    ? await existing.update({ state, changedByUserId }, { transaction })
    : await db.AttendanceRecord.create({ sessionId, userId, state, changedByUserId }, { transaction });
  return { record, previousState, reason };
};
