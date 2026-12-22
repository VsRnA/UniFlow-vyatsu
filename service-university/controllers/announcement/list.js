import listAnnouncements from './srv/list.js';

export default ({ payload }) => listAnnouncements({
  limit: payload.limit ?? 50,
  beforeId: payload.beforeId,
});
