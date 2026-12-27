import { useEffect, useState } from 'react';
import { type Dashboard, portalStudentDashboard, portalTeacherDashboard } from '../../../shared/api/academic.generated';
import type { GroupMembership } from '../../../entities/user';
import { weekOf } from './calendar';
import { useCachedData, type Api } from './learning';
import { freshness } from './queryCache';
import { makePreview, readPreview, writePreview } from './dashboardPreview';

export const scheduleKey = (group: string, day: string) => 'schedule:' + group + ':' + weekOf(day).from;

export function useDashboard(api: Api, userId: number, group: GroupMembership | undefined, day: string, enabled: boolean) {
  const teacher = group?.role === 'teacher';
  const scope = group ? [userId, group.id, group.role, day].join(':') : '';
  const [snapshot, setSnapshot] = useState<{ scope: string; value: Awaited<ReturnType<typeof readPreview>> }>();
  const load = teacher ? portalTeacherDashboard : portalStudentDashboard;
  const key = 'dashboard:' + scope;
  const data = useCachedData(api, enabled && scope ? key : '', freshness.progress, async signal => {
    if (!group) throw new Error('Группа не выбрана');
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal.addEventListener('abort', cancel, { once: true });
    const timer = window.setTimeout(cancel, 15_000);
    const result = await load({ groupId: group.id }, api.token, controller.signal)
      .catch(error => {
        if (controller.signal.aborted && !signal.aborted) throw new Error('Сервер не ответил за 15 секунд.');
        throw error;
      })
      .finally(() => {
        window.clearTimeout(timer);
        signal.removeEventListener('abort', cancel);
      });
    signal.throwIfAborted();
    if (result.day === day) {
      if (!teacher) api.cache.setQueryData([scheduleKey(group.code, day)], result.schedule);
      void writePreview(makePreview(scope, result, group.code, teacher));
    }
    return result;
  });

  useEffect(() => {
    if (!enabled || !scope || data) {
      setSnapshot(undefined);
      return;
    }
    let active = true;
    void readPreview(scope).then(value => {
      if (active) setSnapshot({ scope, value });
    });
    return () => { active = false; };
  }, [enabled, scope, data]);
  const preview = !data && !api.error && snapshot?.scope === scope ? snapshot.value : undefined;
  const cached = !enabled && scope ? api.cache.getQueryState<Dashboard>([key]) : undefined;
  const recent = cached && !cached.isInvalidated && Date.now() - cached.dataUpdatedAt < freshness.courses
    ? cached.data?.summary : undefined;
  return { data, preview, recent };
}
