import { NotFoundError } from '#errors';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { rCourseAnnouncements, rCourses } from '#repositories';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async ({ payload, context }) => {
  const { userId } = assertServiceUser(context);
  const course = await rCourses.get(payload.courseId);
  if (!course) throw new NotFoundError('Учебный курс не найден');
  assertCourseTeacher(course, userId);
  const announcement = await rCourseAnnouncements.create({
    courseId: course.id,
    title: payload.title,
    body: payload.body,
    createdByUserId: userId,
    publishedAt: new Date(),
  });
  return {
    id: announcement.id,
    courseId: announcement.courseId,
    title: announcement.title,
    body: announcement.body,
    createdByUserId: userId,
    publishedAt: announcement.publishedAt,
  };
};
