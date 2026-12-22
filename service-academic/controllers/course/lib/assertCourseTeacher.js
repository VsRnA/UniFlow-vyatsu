import { ForbiddenError } from '#errors';

export default (course, userId) => {
  if (!course || course.teacherUserId !== userId) {
    throw new ForbiddenError('Операция доступна только назначенному преподавателю курса');
  }
};
