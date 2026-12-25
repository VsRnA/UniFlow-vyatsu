import { useEffect, useRef, useState } from 'react';
import { apiRequest, ApiError } from '../../../shared/api';
export type Course = { id: number; name: string; teacherUserId: number; termCode: string | null };
export type Assignment = {
  id: number;
  courseId: number;
  courseName?: string;
  title: string;
  instructions: string;
  dueAt: string;
  state: string;
  allowResubmission: boolean;
  mySubmissionState?: string;
  myScore?: number;
  myOutcome?: 'passed' | 'failed';
};
export type Submission = {
  id: number;
  userId: number;
  assignmentId: number;
  fileName: string;
  submittedAt: string;
  attemptNumber: number;
  state: string;
};
export type Grade = {
  id: number;
  userId: number;
  score: number | null;
  outcome: string | null;
  comment: string | null;
};
export type Notice = { id: number; title: string; body: string; publishedAt: string; courseId?: number };
export type Material = {
  id: number;
  title: string;
  description: string | null;
  fileUrl: string | null;
  sourceUrl: string | null;
};
export type Member = { userId: number; firstName: string; lastName: string; role: string };
export type Variant = {
  id: number;
  label: string;
  capacity: number;
  selectedByMe: boolean;
  selectedCount: number;
};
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
  const [revision, refresh] = useState(0);
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const get = <T>(path: string) => apiRequest<T>(path, { token });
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
      if (reload) refresh((n) => n + 1);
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
    get,
    save,
    run,
    fail,
    token,
    revision,
    busy,
    error,
    message,
    retry: () => {
      setError('');
      refresh((n) => n + 1);
    },
  };
}
export type Api = ReturnType<typeof useLearningApi>;
export function useData<T>(api: Api, key: string, load: () => Promise<T>) {
  const [result, setResult] = useState<{ key: string; value: T; revision: number }>();
  useEffect(() => {
    setResult(undefined);
    if (!key) return;
    let active = true;
    load()
      .then((value) => {
        if (active) setResult({ key, value, revision: api.revision });
      })
      .catch((e) => {
        if (active) api.fail(e);
      });
    return () => {
      active = false;
    };
  }, [key, api.revision, api.token]);
  return result?.key === key && result.revision === api.revision ? result.value : undefined;
}
export function useCourses(api: Api, group: string) {
  const key = group ? coursesPath + '?' + new URLSearchParams({ groupCode: group }) : '';
  return useData(api, key, () => api.get<Course[]>(key));
}
export function useTasks(api: Api, courses: Course[] | undefined) {
  const result = useData(api, courses ? JSON.stringify(courses.map((c) => c.id)) : '', async () => {
    const lists = await Promise.allSettled(
      courses!.map((c) => api.get<Assignment[]>(coursesPath + '/' + c.id + '/assignments')),
    );
    const failed = lists.filter((result) => result.status === 'rejected');
    const unauthorized = failed.find(
      (result) => result.reason instanceof ApiError && result.reason.status === 401,
    );
    if (unauthorized) throw unauthorized.reason;
    const items = lists.flatMap((result, index) =>
      result.status === 'fulfilled'
        ? result.value.map((item) => ({ ...item, courseName: courses![index].name }))
        : [],
    );
    return { items: items.sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt)), missing: failed.length };
  });
  useEffect(() => {
    if (result?.missing)
      api.fail(new Error('Список заданий неполный. Не загружено курсов: ' + result.missing));
  }, [result]);
  return result?.items;
}

export type Session = {
  sessionId: number;
  scheduleId: number;
  state: string;
  closesAt: string;
  mark: string | null;
  date: string;
  startsAt: string;
  subject: string;
};

export function useAttendance(api: Api, groupCode: string) {
  const path = academic + '/attendance/history?' + new URLSearchParams({ groupCode, includeOpen: 'true' });
  return useData(api, groupCode ? path : '', () => api.get<Session[]>(path));
}
