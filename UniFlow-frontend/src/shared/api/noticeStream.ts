import { ApiError } from './client';

// EventSource cannot send the JWT authorization header used by the WebApp.
export function watchNotices(groupId: number, token: string, refresh: () => void, fail: (error: Error) => void) {
  let active: AbortController | undefined;
  let timer: number;
  let delay = 1000;

  async function connect() {
    window.clearTimeout(timer);
    active?.abort();
    const controller = new AbortController();
    active = controller;
    const { signal } = controller;
    try {
      const response = await fetch(`/api/portal/v1/groups/${groupId}/notices/stream`, {
        headers: { authorization: `JWT ${token}`, accept: 'text/event-stream' },
        signal,
      });
      if (signal.aborted) return;
      if ([401, 403, 404].includes(response.status)) {
        if (response.status === 401) fail(new ApiError(401, null));
        else refresh();
        return;
      }
      if (!response.ok || !response.body || !response.headers.get('content-type')?.startsWith('text/event-stream')) {
        throw new Error('Поток уведомлений недоступен');
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = '';
      while (!signal.aborted) {
        const { done, value } = await reader.read();
        if (done || signal.aborted) break;
        pending += decoder.decode(value, { stream: true });
        const frames = pending.split(/\r?\n\r?\n/);
        pending = frames.pop() ?? '';
        if (frames.includes('data: refresh')) {
          refresh();
          delay = 1000;
        }
      }
    } catch {
      if (signal.aborted) return;
      // Recover the inbox through HTTP while the stream is unavailable.
      refresh();
    }
    if (signal.aborted) return;
    timer = window.setTimeout(connect, delay);
    delay = Math.min(delay * 2, 30000);
  }

  function resume() {
    if (!document.hidden) void connect();
  }
  void connect();
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('online', resume);
  return () => {
    document.removeEventListener('visibilitychange', resume);
    window.removeEventListener('online', resume);
    active?.abort();
    window.clearTimeout(timer);
  };
}
