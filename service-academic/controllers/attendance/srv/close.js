import { ConflictError, ForbiddenError, NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAttendanceSessions } from '#repositories';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const session = await rAttendanceSessions.get(payload.sessionId);
  if (!session) throw new NotFoundError('Отметка посещаемости не найдена');
  if (session.schedule.teacherUserId !== userId) throw new ForbiddenError('Нет доступа к посещаемости');
  if (session.state !== 'open') throw new ConflictError('Отметка посещаемости уже закрыта');
  const updated = await rAttendanceSessions.update(session.id, { state: 'closed' });
  return { id: updated.id, scheduleId: updated.scheduleId, state: updated.state, closesAt: updated.closesAt };
};
