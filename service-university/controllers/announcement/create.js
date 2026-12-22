import createAnnouncement from './srv/create.js';

export default ({ payload, context }) => createAnnouncement({ payload, context });
