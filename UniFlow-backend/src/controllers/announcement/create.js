import { ForbiddenError } from '#errors';
import { rUniversityAnnouncements } from '#repos';

export default ({ payload, context }) => {
  if (!context.user.roles.includes('admin')) {
    throw new ForbiddenError('Операция доступна только администратору');
  }

  return rUniversityAnnouncements.create({
    title: payload.title.trim(),
    body: payload.body.trim(),
    sourceUrl: payload.sourceUrl,
  });
};
