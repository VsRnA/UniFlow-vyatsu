// Mirror the journal: keep the largest submitted attempt number per student and task.
export function pendingByAssignment(attempts) {
  const latest = new Map();
  for (const attempt of attempts) {
    const { assignmentId, userId, state } = attempt;
    if (state === 'pending' || state === 'expired') continue;
    const key = assignmentId + ':' + userId;
    if (!latest.has(key) || latest.get(key).attemptNumber < attempt.attemptNumber) latest.set(key, attempt);
  }
  const counts = new Map();
  const pending = [...latest.values()].filter(row => row.state === 'submitted')
    .sort((a, b) => b.submittedAt - a.submittedAt);
  for (const { assignmentId } of pending) {
    counts.set(assignmentId, (counts.get(assignmentId) ?? 0) + 1);
  }
  return counts;
}

export function selectCards(tasks, counts = new Map(), now = Date.now()) {
  const upcoming = tasks.filter(task => task.state === 'published' && Date.parse(task.myRevisionDueAt ?? task.dueAt) > now
    && !task.myOutcome && task.myScore === undefined
    && !['submitted', 'accepted'].includes(task.mySubmissionState)).slice(0, 3);
  const graded = tasks.filter(task => task.myScore !== undefined || task.myOutcome).slice(-2).reverse();
  const byId = new Map(tasks.map(task => [task.id, task]));
  const review = [...counts.keys()].slice(0, 3).map(id => byId.get(id));
  return {
    upcoming,
    graded,
    pending: review,
    pendingCount: [...counts.values()].reduce((total, count) => total + count, 0),
  };
}
