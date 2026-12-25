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
          const result = await scheduleSource.parseGroupSchedule(schedule);
          if (result.status === 'SUCCESS') return result;
          // Older consumers check error before replacing the published range.
          return {
            groupCode: schedule.groupCode,
            status: result.status,
            error: result.warnings.find(({ code }) => code !== 'CHECK_FIELDS')?.code ?? 'No lessons recognized',
          };
        } catch (error) {
          return {
            groupCode: schedule.groupCode,
            status: error.name === 'TimeoutError' ? 'TIMEOUT' : 'FAILED',
            retryable: error.name === 'TimeoutError' || error.retryable === true,
            error: error.message || 'Schedule parsing failed',
          };
        }
      }));

      return { results };
    },
  },
};
