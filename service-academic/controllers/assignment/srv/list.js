import { rAssignments, rCourses } from '#repositories';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { NotFoundError } from '#errors';
import withProgress from '../lib/withProgress.js';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async (query) => {
  if (query.includeDrafts) {
    const { userId } = assertServiceUser(query.context);
    const course = await rCourses.get(query.courseId);
    if (!course) throw new NotFoundError('Учебный курс не найден');
    assertCourseTeacher(course, userId);
  }
  const assignments = await rAssignments.list(query);
  return withProgress(assignments, query.context);
};
