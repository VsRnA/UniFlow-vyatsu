export type AssistantResult = {
  resource_id: string;
  title: string;
  url: string;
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

export async function searchAssistant(query: string, signal: AbortSignal): Promise<AssistantResult[]> {
  const response = await fetch('/assistant/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, limit: 5 }),
    credentials: 'omit',
    signal,
  });
  if (!response.ok) throw new Error('Поиск недоступен');

  const payload = await response.json();
  if (!Array.isArray(payload?.results)) throw new Error('Неверный формат ответа поиска');
  return payload.results.filter(isSearchResult);
}
