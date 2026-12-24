import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAttendanceSessions } from '#repositories';

export default ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  return rAttendanceSessions.history({
    groupCode: payload.groupCode,
    teacherUserId: payload.teaching ? userId : undefined,
    userId,
    limit: 100,
  });
};
