import type { ScheduleItem } from '../../../shared/api/academic.generated';

export function isUpcoming(item: ScheduleItem, day: string, time: string) {
  return item.date > day || (item.date === day && item.endsAt > time);
}

export function examSchedule(exams: ScheduleItem[], day: string, time: string, filters: { subject: string; status: string }) {
  const futureExams: ScheduleItem[] = [];
  const completedExams: ScheduleItem[] = [];
  for (const exam of exams) {
    if (filters.subject && exam.subject !== filters.subject) continue;
    if (isUpcoming(exam, day, time)) {
      if (filters.status !== 'past') futureExams.push(exam);
    } else if (filters.status !== 'upcoming') {
      completedExams.push(exam);
    }
  }
  const byStart = (a: ScheduleItem, b: ScheduleItem) => (a.date + a.startsAt).localeCompare(b.date + b.startsAt);
  futureExams.sort(byStart);
  completedExams.sort((a, b) => byStart(b, a));
  return { futureExams, completedExams, nextExam: futureExams[0] };
}
