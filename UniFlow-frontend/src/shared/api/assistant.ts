import { apiRequest } from './client';

export type AssistantResult = {
  resource_id: string;
  title: string;
  url: string;
};

export type AssistantChatResponse = {
  answer: string;
  results: AssistantResult[];
  sources: AssistantResult[];
  query_type: string;
  status: 'answered' | 'no_results' | 'degraded';
  degraded_reason: string | null;
};

function isSearchResult(item: unknown): item is AssistantResult {
  if (!item || typeof item !== 'object') return false;
  const result = item as Partial<AssistantResult>;
  if (typeof result.resource_id !== 'string' || typeof result.title !== 'string' || !result.title.trim()) return false;
  if (typeof result.url !== 'string') return false;
  try {
    const { protocol } = new URL(result.url);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

export async function chatWithAssistant(query: string, signal: AbortSignal): Promise<AssistantChatResponse> {
  const token = sessionStorage.getItem('uniflow.sessionToken') || undefined;
  const payload = await apiRequest<Partial<AssistantChatResponse>>('/assistant/v1/chat', {
    token,
    method: 'POST',
    body: { query, limit: 5 },
    signal,
  });
  if (typeof payload?.answer !== 'string' || !Array.isArray(payload.results) || !Array.isArray(payload.sources)) {
    throw new Error('Неверный формат ответа помощника');
  }
  return {
    answer: payload.answer,
    results: payload.results.filter(isSearchResult),
    sources: payload.sources.filter(isSearchResult),
    query_type: payload.query_type || 'unknown',
    status: payload.status || 'answered',
    degraded_reason: payload.degraded_reason || null,
  };
}
