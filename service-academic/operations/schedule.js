import listSchedule from '#controllers/schedule/list.js';
import replaceScheduleRange from '#controllers/schedule/replaceRange.js';
import overrideRoom from '#controllers/schedule/overrideRoom.js';
import clearRoomOverride from '#controllers/schedule/clearRoomOverride.js';

export default {
  getTodaySchedule: {
    handler: listSchedule,
  },
  getScheduleRange: {
    handler: listSchedule,
  },
  getTeacherScheduleRange: {
    handler: listSchedule,
  },
  replaceScheduleRange: {
    handler: replaceScheduleRange,
  },
  overrideRoom: { handler: overrideRoom },
  clearRoomOverride: { handler: clearRoomOverride },
};
