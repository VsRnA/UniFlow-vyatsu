import listAnnouncements from '../controllers/announcement/list.js';
import createAnnouncement from '../controllers/announcement/create.js';

export default {
  listUniversityAnnouncements: {
    handler: listAnnouncements,
  },
  createUniversityAnnouncement: {
    handler: createAnnouncement,
  },
};
