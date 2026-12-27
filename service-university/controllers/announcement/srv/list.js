import { rAnnouncements } from '#repositories';

export default async (query) => {
  const announcements = await rAnnouncements.list(query);
  return announcements.map((announcement) => ({
    id: announcement.id,
    title: announcement.title,
    body: announcement.body,
    ...(announcement.card && { card: announcement.card }),
    sourceUrl: announcement.sourceUrl,
    publishedAt: announcement.publishedAt,
  }));
};
