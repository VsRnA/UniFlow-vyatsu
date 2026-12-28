import { useQuery } from '@tanstack/react-query';
import { freshness, sessionCache } from './queryCache';
import { getAttendanceHistory, listCoursesForGroup, type Course } from '../../../shared/api/academic.generated';
export type { Course, Material, Session } from '../../../shared/api/academic.generated';
import { useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest, ApiError } from '../../../shared/api';
import { listGroupAssignments, type Assignment as CourseAssignment } from '../../../shared/api/academic.generated';
export type { Submission, Grade, Variant } from '../../../shared/api/academic.generated';
export type Assignment = CourseAssignment & { courseName?: string };
export type Notice = { id: number; title: string; body: string; publishedAt: string; courseId?: number };
export type Member = { userId: number; firstName: string; lastName: string; role: string };
export function validSubmissionUrl(url: string) {
  return /^https?:\/\//i.test(url) || url === '/favt-lab-3.txt' || /^\/favt\/[0-5]\.txt$/.test(url);
}

export const academic = '/academic/v1';
export const coursesPath = academic + '/courses';
export const assignmentPath = (id: number) => academic + '/assignments/' + id;
export const dateTime = (date: string) =>
  new Date(date).toLocaleString('ru-RU', {
    timeZone: 'Europe/Kirov',
    dateStyle: 'short',
    timeStyle: 'short',
  });
export function useLearningApi(token: string, expire: (message: string) => void) {
  const [cache] = useState(sessionCache);
  const [revision, refresh] = useState(0);
  useEffect(() => {
    cache.mount();
    return () => { cache.unmount(); cache.clear(); };
  }, [cache]);
  function reloadData() {
    void cache.invalidateQueries();
    refresh(n => n + 1);
  }
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 3500);
    return () => window.clearTimeout(timer);
  }, [message, revision]);
  const get = <T>(path: string, signal?: AbortSignal) => apiRequest<T>(path, { token, signal });
  function fail(e: unknown) {
    if (e instanceof ApiError && e.status === 401) expire('Сессия истекла. Откройте приложение через бота.');
    else setError(e instanceof Error ? e.message : 'Ошибка запроса');
  }
  async function run(action: () => Promise<unknown>, success = '', reload = true) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await action();
      if (reload) reloadData();
      setMessage(success);
      return true;
    } catch (e) {
      fail(e);
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  function save(
    path: string,
    body?: unknown,
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST',
    success = 'Сохранено',
  ) {
    return run(() => apiRequest(path, { token, body, method }), success);
  }
  return {
    cache,
    get,
    save,
    run,
    fail,
    token,
    revision,
    busy,
    error,
    message,
    clearFeedback: () => {
      setError('');
      setMessage('');
    },
    retry: () => {
      setError('');
      reloadData();
    },
  };
}
export type Api = ReturnType<typeof useLearningApi>;
export function useData<T>(api: Api, key: string, load: (signal: AbortSignal) => Promise<T>) {
  const [result, setResult] = useState<{ key: string; value: T; revision: number }>();
  useEffect(() => {
    setResult(undefined);
    if (!key) return;
    const controller = new AbortController();
    load(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setResult({ key, value, revision: api.revision });
      })
      .catch((e) => {
        if (!controller.signal.aborted) api.fail(e);
      });
    return () => {
      controller.abort();
    };
  }, [key, api.revision, api.token]);
  return result?.key === key && result.revision === api.revision ? result.value : undefined;
}
export function useCachedData<T>(api: Api, key: string, staleTime: number, load: (signal: AbortSignal) => Promise<T>) {
  const { data, error } = useQuery({
    queryKey: [key],
    enabled: !!key,
    queryFn: ({ signal }) => load(signal),
    staleTime,
    refetchInterval: key.startsWith('materials:') ? freshness.materials : false,
  }, api.cache);
  useEffect(() => {
    if (key && error) api.fail(error);
  }, [error, key]);
  return key && !error ? data : undefined;
}

export function useCourses(api: Api, group: string) {
  const key = group ? coursesPath + '?' + new URLSearchParams({ groupCode: group }) : '';
  return useCachedData(api, key, freshness.courses, signal => listCoursesForGroup({ groupCode: group }, api.token, signal));
}
export function useTasks(api: Api, courses: Course[] | undefined) {
  const groupCode = courses?.[0]?.groupCode ?? '';
  const rows = useCachedData(api, groupCode ? 'tasks:' + groupCode : '', freshness.progress,
    signal => listGroupAssignments({ groupCode }, api.token, signal));
  return useMemo(() => {
    if (!courses) return undefined;
    if (!courses.length) return [];
    if (!rows) return undefined;
    const names = new Map(courses.map(course => [course.id, course.name]));
    return rows.map(row => ({ ...row, courseName: names.get(row.courseId) ?? '' }));
  }, [courses, rows]);
}

export function useAttendance(api: Api, groupCode: string, refreshKey = '') {
  const path = academic + '/attendance/history?' + new URLSearchParams({ groupCode, includeOpen: 'true' });
  return useData(api, groupCode ? path + refreshKey : '', (signal) => getAttendanceHistory({ groupCode, includeOpen: true }, api.token, signal));
}
