export type ApiErrorPayload = {
  code?: string;
  message?: string;
};

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, payload: ApiErrorPayload | null) {
    super(payload?.message || 'Не удалось выполнить запрос');
    this.name = 'ApiError';
    this.status = status;
    this.code = payload?.code;
  }
}

type ApiEnvelope<T> = {
  data?: T;
  error?: ApiErrorPayload;
};

type ApiRequestOptions = {
  token?: string;
  idempotencyKey?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
};

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers = new Headers();
  if (options.idempotencyKey) headers.set("Idempotency-Key", options.idempotencyKey);
  if (options.body !== undefined && !(options.body instanceof FormData)) headers.set('content-type', 'application/json');
  if (options.token) headers.set('authorization', `JWT ${options.token}`);

  const method = options.method ?? 'GET';
  const init = {
    method, headers, signal: options.signal,
    body: options.body instanceof FormData ? options.body : JSON.stringify(options.body),
  };
  if (method !== 'GET') return request<T>(path, init);

  for (let attempt = 1; ; attempt++) {
    const controller = new AbortController();
    const cancel = () => controller.abort();
    if (options.signal?.aborted) throw options.signal.reason;
    options.signal?.addEventListener('abort', cancel, { once: true });
    const timer = setTimeout(cancel, 10_000);
    const start = performance.now();
    try {
      return await request<T>(path, { ...init, signal: controller.signal });
    } catch (error) {
      if (options.signal?.aborted) throw error;
      const timeout = controller.signal.aborted;
      const status = error instanceof ApiError ? error.status : 0;
      const transient = timeout || error instanceof TypeError || [502, 503, 504].includes(status);
      if (!transient) throw error;
      console.warn('UniFlow GET', {
        resource: path.split('?')[0].replace(/\d+/g, ':id'), attempt, status, timeout,
        durationMs: Math.round(performance.now() - start),
      });
      if (attempt === 2) {
        if (timeout) throw new Error('Сервер долго не отвечает. Повторите загрузку.');
        if (error instanceof TypeError) throw new Error('Проверьте подключение к сети и повторите загрузку.');
        throw error;
      }
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', cancel);
    }
  }
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init);
  const envelope = await response.json().catch(error => {
    if (error instanceof SyntaxError) return null;
    throw error;
  }) as ApiEnvelope<T> | null;

  if (!response.ok) throw new ApiError(response.status, envelope?.error || null);
  if (!envelope || !('data' in envelope)) throw new Error('Сервер вернул неожиданный ответ');
  return envelope.data as T;
}
