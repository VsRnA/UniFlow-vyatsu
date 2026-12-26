import type { Assignment, Grade, Member, Submission } from './learning';

export type Work = { task: Assignment; submission: Submission; name: string };
export type Column = { task: Assignment; submissions: Submission[]; grades: Grade[] };

export function latestWorks(columns: Column[], members: Member[]) {
  const names = new Map(members.map(m => [m.userId, m.lastName + ' ' + m.firstName]));
  const works: Work[] = [];
  for (const { task, submissions } of columns) {
    const latest = new Map<number, Submission>();
    for (const row of submissions) {
      if (row.state === 'pending' || row.state === 'expired') continue;
      const previous = latest.get(row.userId);
      if (!previous || previous.attemptNumber < row.attemptNumber) latest.set(row.userId, row);
    }
    for (const submission of latest.values()) {
      works.push({ task, submission, name: names.get(submission.userId) ?? '№' + submission.userId });
    }
  }
  return works.sort((a, b) => Date.parse(b.submission.submittedAt) - Date.parse(a.submission.submittedAt));
}

export function filterWorks(works: Work[], query: string, state: string) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return works.filter(({ name, task, submission }) => {
    if (state !== 'all' && submission.state !== state) return false;
    const text = [name, task.title, task.courseName].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}
