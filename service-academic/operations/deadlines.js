import { rAssignments } from '#repositories';

export default {
  listUpcomingDeadlines: { handler: ({ payload }) => rAssignments.deadlines(payload) },
};
