import { useEffect, useState } from 'react';
import { ApiError } from '../../../shared/api/client';
import { portalGetProfile } from '../../../shared/api/academic.generated';
import type { CurrentUser, GroupMembership } from './types';

export type Profile = {
  user: CurrentUser;
  groups: GroupMembership[];
  group?: GroupMembership;
};

export function useProfile(token: string, expire: (message: string) => void) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ token: string; profile?: Profile; error?: string }>();

  useEffect(() => {
    if (!token) {
      setResult(undefined);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    let active = true;
    const { signal } = controller;
    portalGetProfile({}, token, signal)
      .then(({ user: raw, groups }) => {
        if (!active) return;
        const user = {
          ...raw,
          middleName: raw.middleName ?? null,
          selectedGroupId: raw.selectedGroupId ?? null,
          selectedGroup: raw.selectedGroup ?? null,
        };
        const group = groups.find(item => item.id === user.selectedGroupId) ?? groups[0];
        setResult({ token, profile: { user, groups, group } });
      })
      .catch(error => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          expire('Сессия истекла. Откройте приложение через бота.');
          return;
        }
        setResult({ token, error: signal.aborted ? 'Сервер не ответил за 15 секунд.' : 'Не удалось загрузить профиль.' });
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [token, attempt, expire]);

  function refresh() {
    setResult(undefined);
    setAttempt(value => value + 1);
  }
  const current = result?.token === token ? result : undefined;
  return { profile: current?.profile, error: current?.error, refresh };
}
