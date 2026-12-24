import { ForbiddenError } from '#errors';

export default (course, userId) => {
  if (!course?.isActive || course.teacherUserId !== userId) {
    throw new ForbiddenError('Операция доступна только назначенному преподавателю курса');
  }
};
