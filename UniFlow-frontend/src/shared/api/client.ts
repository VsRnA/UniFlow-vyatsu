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

  const response = await fetch(`/api${path}`, {
    method: options.method || 'GET',
    headers,
    signal: options.signal,
    body: options.body instanceof FormData ? options.body : JSON.stringify(options.body),
  });
  const envelope = await response.json().catch(() => null) as ApiEnvelope<T> | null;

  if (!response.ok) throw new ApiError(response.status, envelope?.error || null);
  if (!envelope || !('data' in envelope)) throw new Error('Сервер вернул неожиданный ответ');
  return envelope.data as T;
}
