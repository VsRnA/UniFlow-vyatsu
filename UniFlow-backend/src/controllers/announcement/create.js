import { ForbiddenError } from '#errors';
import { rUniversityAnnouncements } from '#repos';

import { afterChange, universityNotice } from '#services/groupNotices.js';

export default async ({ payload, context }) => {
  if (!context.user.roles.includes('admin')) {
    throw new ForbiddenError('Операция доступна только администратору');
  }

  const announcement = await rUniversityAnnouncements.create({
    card: payload.card,
    title: payload.title.trim(),
    body: payload.body.trim(),
    sourceUrl: payload.sourceUrl,
  });
  await afterChange('announcement', () => universityNotice(announcement, context.user.id));
  return announcement;
};
