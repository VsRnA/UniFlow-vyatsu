import listSchedule from '#controllers/schedule/list.js';
import replaceScheduleRange from '#controllers/schedule/replaceRange.js';

export default {
  getTodaySchedule: {
    handler: listSchedule,
  },
  getScheduleRange: {
    handler: listSchedule,
  },
  replaceScheduleRange: {
    handler: replaceScheduleRange,
  },
};
