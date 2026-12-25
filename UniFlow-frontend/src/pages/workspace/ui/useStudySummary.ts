import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api';
import { cancelSummary, getSummary, prepareSummary } from '../../../shared/api/study';

export type SummaryReply = { message: string; markdown?: string };

type ActiveSummary = { message: string; id?: string; cancelling?: boolean; warning?: string };

export function useStudySummary(token: string, invalidate: (message: string) => void) {
  const [active, setActive] = useState<ActiveSummary>();
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), [token]);

  function describe(error: unknown) {
    if (error instanceof ApiError && error.status === 401) {
      invalidate('Сессия истекла. Откройте UniFlow через бота ещё раз.');
    }
    if (error instanceof ApiError && error.status === 413) {
      return 'Сервер отклонил загрузку из-за размера файла (HTTP 413). Попробуйте уменьшить файл.';
    }
    if (error instanceof TypeError) return 'Не удалось связаться с сервисом конспектов.';
    return error instanceof Error ? error.message : 'Не удалось создать конспект.';
  }

  async function start(files: File[], finish: (reply: SummaryReply) => void) {
    if (controller.current) return;
    const task = new AbortController();
    controller.current = task;
    const { signal } = task;
    const report = (message: string) => setActive({ message });
    report('Проверяю доступные форматы…');
    try {
      const id = await prepareSummary(token, files, signal, report);
      setActive({ id, message: 'В очереди…' });
      let failures = 0;
      while (!signal.aborted) {
        await new Promise((resolve) => window.setTimeout(resolve, 2500));
        if (signal.aborted) return;
        let job;
        try {
          job = await getSummary(token, id, signal);
          failures = 0;
        } catch (error) {
          if (signal.aborted) return;
          if (error instanceof ApiError && error.status < 500 && error.status !== 429) throw error;
          if (++failures > 3) throw error;
          setActive((prev) => prev && { ...prev, message: 'Восстанавливаю соединение…' });
          continue;
        }
        if (signal.aborted) return;
        const { status, progress, summary_markdown } = job;
        if (status === 'succeeded' || status === 'partial') {
          if (!summary_markdown) throw new Error('Сервис вернул пустой конспект.');
          finish({ message: status === 'partial' ? 'Часть материала не удалось обработать.' : '', markdown: summary_markdown });
          return;
        }
        if (status === 'cancelled' || status === 'failed') {
          finish({ message: status === 'cancelled' ? 'Создание конспекта отменено.' : 'Не удалось обработать материалы. Проверьте формат и количество страниц PDF.' });
          return;
        }
        if (status === 'cancel_requested') {
          setActive({ id, cancelling: true, message: 'Отменяю создание конспекта…' });
          continue;
        }
        const count = progress?.materials_total ? ` · ${progress.materials_completed} из ${progress.materials_total} файлов` : '';
        const message = status === 'queued' ? 'В очереди…' : 'Готовлю конспект…' + count;
        setActive((prev) => prev && { ...prev, message });
      }
    } catch (error) {
      if (!signal.aborted) finish({ message: describe(error) });
    } finally {
      if (controller.current === task) {
        controller.current = null;
        setActive(undefined);
      }
    }
  }

  async function cancel() {
    const task = controller.current;
    if (!active?.id || active.cancelling || !task) return;
    setActive({ ...active, cancelling: true, warning: undefined });
    try {
      await cancelSummary(token, active.id, task.signal);
    } catch (error) {
      if (controller.current !== task) return;
      const warning = describe(error);
      setActive((prev) => prev && { ...prev, cancelling: false, warning });
    }
  }

  return { active, start, cancel };
}
