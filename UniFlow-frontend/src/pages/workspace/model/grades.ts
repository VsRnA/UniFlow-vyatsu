import type { Assignment, Course, FinalResult, Quiz } from '../../../shared/api/academic.generated';
import { universityTime } from './calendar';
import { academicTerm } from './terms';

export function calendarTerm(code: string) {
  const match = /^(\d{4})-(\d+)$/.exec(code);
  if (!match) return code;
  return match[1] + (Number(match[2]) % 2 ? '-1' : '-2');
}

export function semesterName(code: string, courses: Course[], current: string, active?: number | null) {
  if (!/^\d{4}-[12]$/.test(code)) return code;
  const [year, half] = code.split('-').map(Number);
  const anchor = courses.find(c => c.termCode && /^\d{4}-([3-9]|1\d)$/.test(c.termCode));
  const [baseYear, semester] = anchor?.termCode?.split('-').map(Number) ?? [year, half];
  const [currentYear, currentHalf] = current.split('-').map(Number);
  const number = active ? active + 2 * (year - currentYear) + half - currentHalf
    : semester + 2 * (year - baseYear) + half - (semester % 2 || 2);
  return ((active || anchor) && number > 0 ? number + ' семестр' : half === 1 ? 'Осенний семестр' : 'Весенний семестр')
    + ' · ' + year + '/' + String(year + 1).slice(-2);
}

export type Work = {
  title: string;
  type: string;
  date: string;
  score?: number;
  maximum?: number;
  outcome?: Assignment['myOutcome'];
  assignment?: Assignment;
  quizId?: number;
};

export function resultLabel(work: Work, compact = false) {
  if (work.score !== undefined) {
    if (!work.maximum) return String(work.score);
    return work.score + (compact ? '/' : ' из ') + work.maximum;
  }
  if (work.outcome) return work.outcome === 'passed' ? 'Зачтено' : 'Не зачтено';
  return 'На проверке';
}

export function subjectsForTerm(term: string, courses: Course[], assignments: Assignment[], results: FinalResult[], quizzes: Quiz[]) {
  const subjects = new Map<string, { name: string; teacher?: string | null; mark?: number; works: Work[] }>();
  function subject(name: string) {
    if (!subjects.has(name)) subjects.set(name, { name, works: [] });
    return subjects.get(name)!;
  }
  const byId = new Map(courses.map(c => [c.id, c]));
  for (const course of courses) {
    if (!course.termCode || calendarTerm(course.termCode) === term) subject(course.name).teacher = course.teacherName;
  }
  for (const row of results) {
    if (row.term === term) subject(row.subject).mark = row.mark;
  }
  for (const assignment of assignments) {
    const course = byId.get(assignment.courseId);
    if (!course) continue;
    const period = course.termCode ? calendarTerm(course.termCode) : academicTerm(universityTime(new Date(assignment.dueAt)).day);
    if (period !== term) continue;
    const { myScore: score, myOutcome: outcome, title, assignmentType } = assignment;
    if (score === undefined && !outcome && assignment.mySubmissionState !== 'submitted') continue;
    const date = assignment.myGradedAt ?? assignment.mySubmittedAt;
    if (!date) continue;
    const type = assignmentType === 'lab' ? 'Лабораторная' : assignmentType === 'test' ? 'Тест'
      : /^эссе/i.test(title) ? 'Эссе' : /^практич/i.test(title) ? 'Практика' : 'Работа';
    subject(course.name).works.push({ title, type, assignment, date, score, outcome, maximum: assignment.details?.maximum });
  }
  for (const quiz of quizzes) {
    if (quiz.training) continue;
    const attempt = quiz.attempts.filter(a => a.score !== null && a.gradedAt && academicTerm(universityTime(new Date(a.gradedAt)).day) === term)
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
    if (!attempt?.gradedAt || attempt.score === null || academicTerm(universityTime(new Date(attempt.gradedAt)).day) !== term) continue;
    subject(quiz.subject || 'Тесты').works.push({
      title: quiz.title, type: 'Тест', date: attempt.gradedAt, score: attempt.score, maximum: quiz.total, quizId: quiz.id,
    });
  }
  for (const row of subjects.values()) row.works.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return [...subjects.values()];
}
