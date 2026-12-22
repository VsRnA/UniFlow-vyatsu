import { NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAttendanceSessions } from '#repositories';

export default async ({ payload, context }) => {
  assertServiceUser(context);
  const session = await rAttendanceSessions.get(payload.sessionId);
  if (!session) throw new NotFoundError('Отметка посещаемости не найдена');
  return { id: session.id, state: session.state, groupCode: session.schedule.groupCode };
};
