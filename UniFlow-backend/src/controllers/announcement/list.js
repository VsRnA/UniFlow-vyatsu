import { rUniversityAnnouncements } from '#repos';

export default async ({ query }) => rUniversityAnnouncements.list({
  limit: query.limit,
  beforeId: query.beforeId,
});
