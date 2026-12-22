import createAnnouncement from '#controllers/announcement/create.js';
import listAnnouncements from '#controllers/announcement/list.js';

export default [{
  verb: 'get',
  path: '/announcements/v1',
  handler: listAnnouncements,
}, {
  verb: 'post',
  path: '/announcements/v1',
  handler: createAnnouncement,
  statusCode: 201,
  authedOnly: true,
}];
