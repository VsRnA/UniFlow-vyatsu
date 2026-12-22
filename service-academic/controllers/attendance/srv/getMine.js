import { NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAttendanceChanges, rAttendanceRecords, rAttendanceSessions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const session = await rAttendanceSessions.get(payload.sessionId);
  if (!session) throw new NotFoundError('Отметка посещаемости не найдена');
  const record = await rAttendanceRecords.find({ sessionId: session.id, userId });
  return {
    sessionId: session.id,
    userId,
    state: record?.state ?? null,
    history: (await rAttendanceChanges.list({ sessionId: session.id, userId })).map((change) => ({
      previousState: change.previousState,
      state: change.state,
      changedByUserId: change.changedByUserId,
      reason: change.reason,
      createdAt: change.createdAt,
    })),
  };
};
