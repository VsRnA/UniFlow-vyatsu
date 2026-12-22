import { createHash, randomBytes } from 'node:crypto';
import { ConflictError, ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { sequelize } from '#db';
import { rAttendanceSessions, rSchedules } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const token = randomBytes(32).toString('base64url');
  const session = await sequelize.transaction(async (transaction) => {
    const options = { sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE } };
    const schedule = await rSchedules.get(payload.scheduleId, options);
    if (!schedule) throw new NotFoundError('Занятие не найдено');
    if (schedule.teacherUserId !== userId) {
      throw new ForbiddenError('Открыть посещаемость может только назначенный преподаватель');
    }
    const now = new Date();
    const opensAt = payload.opensAt ? new Date(payload.opensAt) : now;
    const closesAt = payload.closesAt ? new Date(payload.closesAt) : new Date(now.getTime() + 30 * 60 * 1000);
    if (closesAt <= opensAt) throw new ConflictError('Время закрытия должно быть позже открытия');
    const existing = await rAttendanceSessions.getOpenForSchedule(schedule.id, options);
    if (existing) throw new ConflictError('Для этого занятия уже открыта отметка посещаемости');
    const created = await rAttendanceSessions.create({
      scheduleId: schedule.id,
      tokenHash: hash(token),
      openedByUserId: userId,
      opensAt,
      closesAt,
      state: 'open',
    }, options);
    return { schedule, created, opensAt, closesAt };
  });
  return {
    sessionId: session.created.id,
    scheduleId: session.schedule.id,
    token,
    opensAt: session.opensAt,
    closesAt: session.closesAt,
    state: session.created.state,
  };
};

export const hash = (token) => createHash('sha256').update(token).digest('hex');
