import personalProgress from '#services/personalProgress.js';
import { rAssignments, rCourses } from '#repositories';
import assertServiceUser from '#infrastructure/serviceUserContext.js';
import { NotFoundError } from '#errors';
import assertCourseTeacher from '../../course/lib/assertCourseTeacher.js';

export default async (query) => {
  if (query.includeDrafts) {
    const { userId } = assertServiceUser(query.context);
    const course = await rCourses.get(query.courseId);
    if (!course) throw new NotFoundError('Учебный курс не найден');
    assertCourseTeacher(course, userId);
  }
  const assignments = await rAssignments.list(query);
  const progress = await personalProgress(assignments, query.context);
  return assignments.map((assignment) => ({
    id: assignment.id,
    ...progress.get(assignment.id),
    courseId: assignment.courseId,
    title: assignment.title,
    details: assignment.details,
    instructions: assignment.instructions,
    assignmentType: assignment.assignmentType,
    dueAt: assignment.dueAt,
    state: assignment.state,
    allowResubmission: assignment.allowResubmission,
  }));
};
