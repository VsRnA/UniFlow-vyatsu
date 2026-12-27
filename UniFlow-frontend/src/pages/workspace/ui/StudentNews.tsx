import { useEffect, useRef, useState } from 'react';
import type { Api } from '../model/learning';

import './student-news.css';

type Card = {
  cover: 'seminar' | 'library';
  publisher: string;
  date: string;
  heading: string;
  eventDescription?: string;
  sections: { heading: string; text: string }[];
};
type Announcement = { card?: Card; id: number; title: string; body: string; publishedAt: string; sourceUrl?: string | null };
type Props = { userId: number; api: Api; expanded: boolean; selectedId?: number; select: (id?: number) => void; open: () => void; back: () => void };

function sourceLink(value?: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function StudentNews({ userId, api, expanded, selectedId, select, open, back }: Props) {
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
  const related = items?.find(item => item.id !== selectedId);
  useEffect(() => {
    if (expanded) window.scrollTo(0, 0);
  }, [expanded, selectedId]);

  function view(id?: number) {
    if (!expanded) open();
    select(id);
  }

  const all = <button className="news-action" onClick={() => view()}>Все новости и события</button>;
  return <section className="student-news">
    {expanded && <header className="news-header">
      <button onClick={() => selected ? view() : back()} aria-label="Назад">
        <img src="/design-system/news/back.svg" alt="" />
      </button>
      <h1>{selected ? kind(selected) : 'Новости и события'}</h1>
    </header>}
    {!items && !error && <p role="status">Загрузка объявлений…</p>}
    {error && <p role="alert">{error} <button onClick={() => items ? void loadMore() : setReload(value => value + 1)}>Повторить</button></p>}
    {items && !items.length && <p>Объявлений пока нет</p>}
    {selected ? <div className="news-grid news-detail">
      <article key={selected.id}>
        <Preview item={selected} />
        {selected.card && <h2>{selected.card.heading}</h2>}
        <p>{selected.body}</p>
        {!!selected.card?.sections.length && <hr />}
        {selected.card?.sections.map(section => <div className="news-section" key={section.heading}>
          <h2>{section.heading}</h2>
          <p>{section.text}</p>
        </div>)}
        {sourceLink(selected.sourceUrl) && <a href={sourceLink(selected.sourceUrl)} target="_blank" rel="noopener noreferrer">Открыть источник</a>}
        {selected.card?.eventDescription && <SaveEvent item={selected} card={selected.card} userId={userId} />}
        {all}
      </article>
      <aside>
        {related && <><h2>Читайте также</h2><Preview item={related} onClick={() => view(related.id)} /></>}
        {all}
      </aside>
    </div> : <div className={expanded ? 'news-grid' : 'news-grid news-preview'}>
      {(expanded ? items : items?.slice(0, 2))?.map(item => {
        const preview = <Preview key={item.id} item={item} onClick={() => view(item.id)} />;
        if (!expanded) return preview;
        return <article key={item.id}>
          {preview}
          <h2>{item.card?.publisher ?? 'Университет'}</h2>
          <p>{item.body}</p>
          <button className="news-action" onClick={() => view(item.id)}>Открыть {kind(item).toLowerCase()}</button>
        </article>;
      })}
    </div>}
    {expanded && !selected && hasMore && <button className="news-action" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Загрузка…' : 'Показать ещё'}</button>}
  </section>;
}

function kind(item: Announcement) {
  return item.card?.eventDescription ? 'Событие' : 'Объявление';
}

function Preview({ item, onClick }: { item: Announcement; onClick?: () => void }) {
  const date = item.card?.date ?? new Date(item.publishedAt).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'long', timeZone: 'Europe/Kirov',
  });
  const Container = onClick ? 'button' : 'div';
  return <Container className="news-card" onClick={onClick}>
    {item.card && <img alt="" src={`/design-system/news/${item.card.cover}.png`} />}
    <span><small>{kind(item)}<time>{date}</time></small><strong>{item.title}</strong></span>
  </Container>;
}

function SaveEvent({ item, card, userId }: { item: Announcement; card: Card; userId: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const key = `uniflow:event:${userId}:${item.id}`;
  const [saved, setSaved] = useState(() => localStorage.getItem(key) === '1');
  function toggle() {
    if (saved) localStorage.removeItem(key);
    else localStorage.setItem(key, '1');
    setSaved(!saved);
  }
  return <>
    <button className="news-action primary" onClick={() => dialog.current?.showModal()}>
      {saved ? 'Событие сохранено' : 'Сохранить событие'}
    </button>
    <dialog className="news-dialog" ref={dialog} aria-label={item.title}>
      <img alt="" src={`/design-system/news/${card.cover}.png`} />
      <div>
        <h2>{item.title}</h2>
        <p>{card.date} · ВятГУ</p>
        <p>{card.eventDescription}</p>
        <p aria-live="polite">{saved ? 'Событие сохранено. Для участия может понадобиться отдельная регистрация.' : 'Сохраните событие, чтобы вернуться к нему позже. Это не регистрация.'}</p>
        <button className="news-action primary" onClick={toggle}>{saved ? 'Убрать из сохранённых' : 'Сохранить событие'}</button>
        <button onClick={() => dialog.current?.close()}>Закрыть</button>
      </div>
    </dialog>
  </>;
}
