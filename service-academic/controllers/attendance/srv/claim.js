import { createHash, timingSafeEqual } from 'node:crypto';
import { ConflictError, ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { sequelize } from '#db';
import { rAttendanceChanges, rAttendanceRecords, rAttendanceSessions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const result = await sequelize.transaction(async (transaction) => {
    const options = { sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE } };
    const session = await rAttendanceSessions.get(payload.sessionId, options);
    if (!session) throw new NotFoundError('Отметка посещаемости не найдена');
    if (session.state !== 'open' || Date.now() < new Date(session.opensAt).getTime() || Date.now() > new Date(session.closesAt).getTime()) {
      throw new ConflictError('Отметка посещаемости сейчас закрыта');
    }
    if (!safeEqual(session.tokenHash, hash(payload.token))) throw new ForbiddenError('QR-токен недействителен');
    const saved = await rAttendanceRecords.save({
      sessionId: session.id, userId, state: 'claimed', changedByUserId: userId, reason: null,
    }, options);
    if (saved.previousState === 'present' || saved.previousState === 'absent') {
      throw new ConflictError('Преподаватель уже зафиксировал состояние посещаемости');
    }
    if (saved.previousState !== 'claimed') {
      await rAttendanceChanges.create({
        sessionId: session.id, userId, previousState: saved.previousState,
        state: 'claimed', changedByUserId: userId, reason: null,
      }, options);
    }
    return saved.record;
  });
  return serialize(result);
};

const hash = (token) => createHash('sha256').update(token).digest('hex');
const safeEqual = (left, right) => {
  const a = Buffer.from(left, 'hex');
  const b = Buffer.from(right, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
};
const serialize = (record) => ({
  sessionId: record.sessionId, userId: record.userId, state: record.state,
  changedByUserId: record.changedByUserId,
});
