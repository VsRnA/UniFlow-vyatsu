import { rAssignments, rCourses, rGradeRecords, rSubmissions } from '#repositories';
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
    instructions: assignment.instructions,
    assignmentType: assignment.assignmentType,
    dueAt: assignment.dueAt,
    state: assignment.state,
    allowResubmission: assignment.allowResubmission,
  }));
};

async function personalProgress(assignments, context) {
  const progress = new Map();
  if (!assignments.length || !context?.userAssertion) return progress;
  const { userId } = assertServiceUser(context);
  const filter = { assignmentId: assignments.map(({ id }) => id), userId };
  const [attempts, grades] = await Promise.all([
    rSubmissions.list(filter),
    rGradeRecords.list(filter),
  ]);
  // Both lists are newest first. Attempts and grades have independent histories.
  for (const { assignmentId, state } of attempts) {
    if (!progress.has(assignmentId)) progress.set(assignmentId, { mySubmissionState: state });
  }
  for (const { assignmentId, score, outcome } of grades) {
    const item = progress.get(assignmentId) || {};
    if (item.myScore !== undefined || item.myOutcome !== undefined) continue;
    if (score !== null) item.myScore = Number(score);
    else item.myOutcome = outcome;
    progress.set(assignmentId, item);
  }
  return progress;
}
