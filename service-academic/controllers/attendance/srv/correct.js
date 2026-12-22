import { ConflictError, ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { sequelize } from '#db';
import { rAttendanceChanges, rAttendanceRecords, rAttendanceSessions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const session = await rAttendanceSessions.get(payload.sessionId);
  if (!session) throw new NotFoundError('Отметка посещаемости не найдена');
  if (session.schedule.teacherUserId !== userId) throw new ForbiddenError('Нет доступа к посещаемости');
  if (!['present', 'absent'].includes(payload.state)) throw new ConflictError('Преподаватель может отметить только present или absent');

  const record = await sequelize.transaction(async (transaction) => {
    const options = { sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE } };
    const saved = await rAttendanceRecords.save({
      sessionId: session.id,
      userId: payload.userId,
      state: payload.state,
      changedByUserId: userId,
      reason: payload.reason ?? null,
    }, options);
    if (saved.previousState !== payload.state) {
      await rAttendanceChanges.create({
        sessionId: session.id,
        userId: payload.userId,
        previousState: saved.previousState,
        state: payload.state,
        changedByUserId: userId,
        reason: payload.reason ?? null,
      }, options);
    }
    return saved.record;
  });
  return {
    sessionId: record.sessionId,
    userId: record.userId,
    state: record.state,
    changedByUserId: record.changedByUserId,
  };
};
