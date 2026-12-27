import { useEffect, useState } from 'react';
import type { Api } from '../model/learning';
import { dateTime } from '../model/learning';
import './student-news.css';

type Announcement = { id: number; title: string; body: string; publishedAt: string; sourceUrl?: string | null };
type Props = { api: Api; expanded: boolean; selectedId?: number; select: (id?: number) => void; open: () => void; back: () => void };

function sourceLink(value?: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function StudentNews({ api, expanded, selectedId, select, open, back }: Props) {
  const [items, setItems] = useState<Announcement[]>();
  const [error, setError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);
  const [reload, setReload] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setItems(undefined);
    setError('');
    api.get<Announcement[]>('/announcements/v1?limit=50', controller.signal).then((rows) => {
      if (controller.signal.aborted) return;
      setItems(rows);
      setHasMore(rows.length === 50);
    }).catch((failure) => {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Не удалось загрузить объявления');
    });
    return () => controller.abort();
  }, [api.token, reload]);

  async function loadMore() {
    if (!items?.length || loadingMore) return;
    setLoadingMore(true);
    setError('');
    try {
      const rows = await api.get<Announcement[]>(`/announcements/v1?limit=50&beforeId=${items[items.length - 1].id}`);
      setItems([...items, ...rows]);
      setHasMore(rows.length === 50);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Не удалось загрузить объявления');
    } finally {
      setLoadingMore(false);
    }
  }

  const selected = items?.find((item) => item.id === selectedId);
  function goBack() {
    if (selected) select(undefined);
    else back();
  }
  return <section className={`student-news${expanded ? ' student-news--expanded' : ''}`}>
    {expanded && <header className="student-news__header"><button type="button" onClick={goBack} aria-label="Назад">←</button><h1>{selected ? 'Объявление' : 'Объявления'}</h1></header>}
    {!items && !error && <p role="status">Загрузка объявлений…</p>}
    {error && <p className="student-news__error" role="alert">Не удалось загрузить объявления: {error} <button type="button" onClick={() => items ? void loadMore() : setReload((value) => value + 1)}>Повторить</button></p>}
    {items && !items.length && <p className="student-news__empty">Объявлений пока нет</p>}
    {selected ? <article className="student-news__detail"><small>Университет · {dateTime(selected.publishedAt)}</small><h2>{selected.title}</h2><p>{selected.body}</p>{sourceLink(selected.sourceUrl) && <a href={sourceLink(selected.sourceUrl)} target="_blank" rel="noopener noreferrer">Открыть источник ↗</a>}</article> : <div className="student-news__grid">{(expanded ? items : items?.slice(0, 2))?.map((item) => <button type="button" className="student-news__card" key={item.id} onClick={() => { if (!expanded) open(); select(item.id); }}><small>Университет · {dateTime(item.publishedAt)}</small><strong>{item.title}</strong><span>{item.body}</span><b>Открыть объявление →</b></button>)}</div>}
    {expanded && !selected && hasMore && <button className="student-news__more" onClick={() => void loadMore()} disabled={loadingMore}>{loadingMore ? 'Загрузка…' : 'Показать ещё'}</button>}
  </section>;
}
