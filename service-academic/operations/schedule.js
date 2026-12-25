import listSchedule from '#controllers/schedule/list.js';
import replaceScheduleRange from '#controllers/schedule/replaceRange.js';
import overrideRoom from '#controllers/schedule/overrideRoom.js';
import clearRoomOverride from '#controllers/schedule/clearRoomOverride.js';
import importGroupSchedules from '#controllers/schedule/srv/importGroupSchedules.js';
import listGroupCodes from '#controllers/schedule/srv/listGroupCodes.js';

export default {
  getTodaySchedule: {
    handler: listSchedule,
  },
  getScheduleRange: {
    handler: listSchedule,
  },
  listScheduleGroups: {
    handler: listGroupCodes,
  },
  getTeacherScheduleRange: {
    handler: listSchedule,
  },
  importGroupSchedules: {
    handler: importGroupSchedules,
  },
  replaceScheduleRange: {
    handler: replaceScheduleRange,
  },
  overrideRoom: { handler: overrideRoom },
  clearRoomOverride: { handler: clearRoomOverride },
};
