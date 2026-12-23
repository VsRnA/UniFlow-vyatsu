import scheduleSource from '#adapters/scheduleSource/index.js';

export default {
  checkScheduleParserHealth: {
    handler: async () => ({ service: 'service-schedule-parser', status: 'ready' }),
  },
  listGroupSchedules: {
    handler: ({ payload }) => scheduleSource.listGroupSchedules(payload),
  },
  parseGroupSchedules: {
    handler: async ({ payload }) => {
      const results = await Promise.all(payload.schedules.map(async (schedule) => {
        try {
          return await scheduleSource.parseGroupSchedule(schedule);
        } catch (error) {
          return {
            groupCode: schedule.groupCode,
            error: error.message || 'Schedule parsing failed',
          };
        }
      }));

      return { results };
    },
  },
};
