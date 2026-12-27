import { ConflictError, ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { sequelize } from '#db';
import { rAttendanceRecords, rAttendanceSessions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  return sequelize.transaction(async transaction => {
    // Claim locks this same session before accepting a new QR mark.
    const options = { sequelizeOptions: { transaction, lock: transaction.LOCK.UPDATE } };
    const session = await rAttendanceSessions.get(payload.sessionId, options);
    if (!session) throw new NotFoundError('Отметка посещаемости не найдена');
    if (session.schedule.teacherUserId !== userId) throw new ForbiddenError('Нет доступа к посещаемости');
    if (session.state !== 'open') throw new ConflictError('Отметка посещаемости уже закрыта');

    const records = await rAttendanceRecords.list(session.id, options);
    if (records.some(row => row.state === 'claimed')) {
      throw new ConflictError('Проверьте все отметки по QR перед завершением переклички');
    }
    const updated = await rAttendanceSessions.update(session.id, { state: 'closed' }, options);
    return { id: updated.id, scheduleId: updated.scheduleId, state: updated.state, closesAt: updated.closesAt };
  });
};
