import getTodaySchedule from '#controllers/academic/getTodaySchedule.js';

export default [{
  verb: 'get',
  path: '/academic/v1/schedule/today',
  handler: getTodaySchedule,
}];
