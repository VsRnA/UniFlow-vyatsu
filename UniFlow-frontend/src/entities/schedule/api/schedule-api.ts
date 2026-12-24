import { apiRequest } from '../../../shared/api/client';
import { formatDateKey, startOfCurrentWeek } from '../lib/date';
import type { ScheduleItem } from '../model/types';

export function getTodaySchedule(groupCode: string) {
  const params = new URLSearchParams({ groupCode });
  return apiRequest<ScheduleItem[]>(`/academic/v1/schedule/today?${params.toString()}`);
}

export function getScheduleForWeek(groupCode: string, offset: number) {
  const from = startOfCurrentWeek(offset);
  const to = new Date(from);
  to.setDate(to.getDate() + 6);
  const params = new URLSearchParams({
    groupCode,
    from: formatDateKey(from),
    to: formatDateKey(to),
  });
  return apiRequest<ScheduleItem[]>(`/academic/v1/schedule?${params.toString()}`);
}
