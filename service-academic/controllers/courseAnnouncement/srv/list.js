import { NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rCourseAnnouncements, rCourses } from '#repositories';

export default async ({ payload, context }) => {
  assertServiceUser(context);
  const course = await rCourses.get(payload.courseId);
  if (!course) throw new NotFoundError('Учебный курс не найден');
  const announcements = await rCourseAnnouncements.list(course.id);
  return announcements.map((item) => ({
    id: item.id,
    courseId: item.courseId,
    title: item.title,
    body: item.body,
    createdByUserId: item.createdByUserId,
    publishedAt: item.publishedAt,
  }));
};
