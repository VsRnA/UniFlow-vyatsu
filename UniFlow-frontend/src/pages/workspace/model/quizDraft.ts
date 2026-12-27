import { useEffect, useRef, useState } from 'react';
import { portalSaveAnswer, type Quiz } from '../../../shared/api/academic.generated';
import { ApiError } from '../../../shared/api/client';
import type { Api } from './learning';

export type Answer = NonNullable<Quiz['savedAnswers']>[number];
type Draft = { index: number; pending: Record<number, Answer> };
type Status = 'saved' | 'saving' | 'offline' | 'syncing' | 'error';

function read(key: string, total: number): Draft {
  try {
    const draft = JSON.parse(sessionStorage.getItem(key) ?? 'null') as Draft | null;
    if (draft && Number.isInteger(draft.index) && draft.index >= 0 && draft.index < total
      && draft.pending && typeof draft.pending === 'object') return draft;
  } catch {
    // WebViews can disable storage. Keep editing in memory for this page.
  }
  return { index: 0, pending: {} };
}

export function useQuizDraft(api: Api, quiz: Quiz, groupId: number, remaining: number) {
  const attempt = quiz.attempts[0];
  const key = ['uniflow.quiz', attempt.userId, groupId, quiz.id, attempt.id ?? attempt.deadline].join(':');
  const [draft, setDraft] = useState(() => read(key, quiz.total));
  const [status, setStatus] = useState<Status>(() => Object.keys(draft.pending).length ? 'saving' : 'saved');
  const [durable, setDurable] = useState(true);
  const latest = useRef(draft);
  const online = useRef<() => void>(() => {});
  const expired = remaining <= 0;
  const [confirmed, setConfirmed] = useState(() => quiz.savedAnswers ?? []);
  const answers = quiz.questions.map((_, index) =>
    Object.hasOwn(draft.pending, index) ? draft.pending[index] : confirmed[index] ?? null);

  function store(next: Draft) {
    latest.current = next;
    setDraft(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      setDurable(false);
    }
  }

  useEffect(() => {
    if (expired) return;
    let saving = false;
    let inFlight: Draft | undefined;
    let retry: number | undefined;
    const controller = new AbortController();
    const cutoff = performance.now() + remaining * 1000;
    async function flush() {
      if (saving || controller.signal.aborted || performance.now() >= cutoff) return;
      clearTimeout(retry);
      saving = true;
      try {
        while (!controller.signal.aborted && performance.now() < cutoff) {
          const index = Number(Object.keys(latest.current.pending)[0]);
          if (Number.isNaN(index)) {
            setStatus('saved');
            return;
          }
          if (!navigator.onLine) {
            setStatus('offline');
            return;
          }
          inFlight = latest.current;
          const value = inFlight.pending[index];
          setStatus(previous => previous === 'offline' ? 'syncing' : 'saving');
          await portalSaveAnswer({ groupId, body: {
            quizId: quiz.id, attemptId: attempt.id, questionIndex: index,
            ...(typeof value === 'number' ? { choiceIndex: value } : { answer: value }),
          } }, api.token, controller.signal);
          if (controller.signal.aborted) return;
          const current = latest.current;
          if (current.pending[index] !== value) continue;
          const pending = { ...current.pending };
          delete pending[index];
          setConfirmed(previous => {
            const next = [...previous];
            next[index] = value;
            return next;
          });
          store({ ...current, pending });
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) api.fail(error);
        if (inFlight && latest.current.pending !== inFlight.pending) {
          retry = window.setTimeout(flush, 0);
          return;
        }
        const offline = !navigator.onLine || error instanceof TypeError;
        setStatus(offline ? 'offline' : 'error');
        if (offline || (error instanceof ApiError && error.status >= 500)) retry = window.setTimeout(flush, 3000);
      } finally {
        saving = false;
      }
    }
    online.current = flush;
    window.addEventListener('online', flush);
    void flush();
    return () => {
      controller.abort();
      clearTimeout(retry);
      window.removeEventListener('online', flush);
    };
  }, [key, expired, api.token]);

  function choose(answer: Answer) {
    if (expired) return;
    const { index, pending } = latest.current;
    store({ index, pending: { ...pending, [index]: answer } });
    online.current();
  }
  function clearDraft() {
    try { sessionStorage.removeItem(key); } catch { /* No persistent storage. */ }
  }
  return {
    answers, index: draft.index, choose, status, durable, clearDraft,
    pending: Object.keys(draft.pending).length,
    retry: () => online.current(),
    move: (index: number) => store({ ...latest.current, index }),
  };
}
