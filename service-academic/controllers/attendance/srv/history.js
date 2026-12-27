import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rAttendanceSessions } from '#repositories';

function historyRange(term) {
  if (!term) return { limit: 100 };
  const [year, semester] = term.split('-').map(Number);
  return semester === 1
    ? { from: year + '-09-01', until: (year + 1) + '-02-01' }
    : { from: (year + 1) + '-02-01', until: (year + 1) + '-09-01' };
}

export default ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  return rAttendanceSessions.history({
    groupCode: payload.groupCode,
    teacherUserId: payload.teaching ? userId : undefined,
    userId,
    includeOpen: payload.includeOpen === true,
    ...historyRange(payload.term),
  });
};
