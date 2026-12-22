import listSchedule from '#controllers/academic/list.js';

export default [{
  verb: 'get',
  path: '/academic/v1/schedule/today',
  handler: listSchedule,
}, {
  verb: 'get',
  path: '/academic/v1/schedule',
  handler: listSchedule,
}];
