import assertAdministrator from '../../../infrastructure/serviceUserContext.js';
import { rAnnouncements } from '#repositories';

export default async ({ payload, context }) => {
  const userId = assertAdministrator(context);
  const announcement = await rAnnouncements.create({
    title: payload.title,
    card: payload.card ?? null,
    body: payload.body,
    sourceUrl: payload.sourceUrl ?? null,
    isPublished: true,
    publishedAt: new Date(),
    createdByUserId: userId,
  });

  return {
    id: announcement.id,
    ...(announcement.card && { card: announcement.card }),
    title: announcement.title,
    body: announcement.body,
    sourceUrl: announcement.sourceUrl,
    publishedAt: announcement.publishedAt,
  };
};
