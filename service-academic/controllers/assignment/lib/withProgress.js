import personalProgress from '#services/personalProgress.js';

export default async function withProgress(assignments, context) {
  const progress = await personalProgress(assignments, context);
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
}
