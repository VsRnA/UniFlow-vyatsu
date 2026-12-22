import { ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAttendanceChanges, rAttendanceRecords, rAttendanceSessions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const session = await rAttendanceSessions.get(payload.sessionId);
  if (!session) throw new NotFoundError('Отметка посещаемости не найдена');
  if (session.schedule.teacherUserId !== userId) throw new ForbiddenError('Нет доступа к посещаемости');
  const records = await rAttendanceRecords.list(session.id);
  return Promise.all(records.map(async (record) => ({
    sessionId: record.sessionId,
    userId: record.userId,
    state: record.state,
    changedByUserId: record.changedByUserId,
    history: (await rAttendanceChanges.list({ sessionId: session.id, userId: record.userId })).map((change) => ({
      previousState: change.previousState,
      state: change.state,
      changedByUserId: change.changedByUserId,
      reason: change.reason,
      createdAt: change.createdAt,
    })),
  })));
};
