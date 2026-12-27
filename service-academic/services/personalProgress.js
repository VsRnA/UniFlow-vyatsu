import { rGradeRecords, rSubmissions } from '#repositories';
import assertServiceUser from '#infrastructure/serviceUserContext.js';

export default async function personalProgress(assignments, context) {
  const progress = new Map();
  if (!assignments.length || !context?.userAssertion) return progress;
  const { userId } = assertServiceUser(context);
  const filter = { assignmentId: assignments.map(({ id }) => id), userId };
  const [attempts, grades] = await Promise.all([
    rSubmissions.list(filter, {
      sequelizeOptions: { attributes: ['assignmentId', 'state', 'revisionDueAt', 'submittedAt'] },
    }),
    rGradeRecords.list(filter, {
      sequelizeOptions: { attributes: ['assignmentId', 'createdAt', 'score', 'outcome'] },
    }),
  ]);
  // Both lists are newest first. Attempts and grades have independent histories.
  const lastAttempt = new Map();
  for (const { assignmentId, state, revisionDueAt, submittedAt } of attempts) {
    if (progress.has(assignmentId)) continue;
    lastAttempt.set(assignmentId, submittedAt);
    progress.set(assignmentId, {
      mySubmissionState: state,
      ...(submittedAt && { mySubmittedAt: submittedAt.toISOString() }),
      ...(state === 'returned' && revisionDueAt && { myRevisionDueAt: revisionDueAt }),
    });
  }
  for (const { assignmentId, score, outcome, createdAt } of grades) {
    if (createdAt < lastAttempt.get(assignmentId)) continue;
    const item = progress.get(assignmentId) || {};
    if (item.myScore !== undefined || item.myOutcome !== undefined) continue;
    item.myGradedAt = createdAt.toISOString();
    if (score !== null) item.myScore = Number(score);
    else item.myOutcome = outcome;
    progress.set(assignmentId, item);
  }
  return progress;
}
