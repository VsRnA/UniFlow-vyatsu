import { getScheduleRange, getTodaySchedule as today } from '../../../shared/api/academic.generated';
import { formatDateKey, startOfCurrentWeek } from '../lib/date';

export function getTodaySchedule(groupCode: string) {
  return today({ groupCode });
}

export function getScheduleForWeek(groupCode: string, offset: number) {
  const from = startOfCurrentWeek(offset);
  const to = new Date(from);
  to.setDate(to.getDate() + 6);
  return getScheduleRange({ groupCode, from: formatDateKey(from), to: formatDateKey(to) });
}
