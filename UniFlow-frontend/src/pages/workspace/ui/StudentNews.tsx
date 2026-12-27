import { useInfiniteQuery } from '@tanstack/react-query';
import { freshness } from '../model/queryCache';
import { openDialog } from './openDialog';
import { useEffect, useRef, useState } from 'react';
import type { Api } from '../model/learning';

import './student-news.css';

import { listAnnouncements, type Announcement } from '../../../shared/api/academic.generated';

type Card = NonNullable<Announcement['card']>;
type Props = { enabled?: boolean; title?: string; userId: number; api: Api; expanded: boolean; selectedId?: number; select: (id?: number) => void; open: () => void; back: () => void };

function sourceLink(value?: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function StudentNews({ enabled = true, title = 'Новости и события', userId, api, expanded, selectedId, select, open, back }: Props) {
  const limit = expanded ? 50 : 2;
  const news = useInfiniteQuery({
    queryKey: ['news', limit], enabled, staleTime: freshness.announcements,
    initialPageParam: undefined as number | undefined,
    queryFn: ({ signal, pageParam }) => listAnnouncements({ limit, beforeId: pageParam }, api.token, signal),
    getNextPageParam: rows => expanded && rows.length === limit ? rows.at(-1)?.id : undefined,
  }, api.cache);
  const items = news.data?.pages.flat();
  const error = news.error?.message;
  const loadingMore = news.isFetchingNextPage;
  const loadMore = () => { void news.fetchNextPage(); };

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
      <h1>{selected ? kind(selected) : title}</h1>
    </header>}
    {!items && !error && <p role="status">Загрузка объявлений…</p>}
    {error && <p role="alert">{error} <button onClick={() => news.isFetchNextPageError ? loadMore() : void news.refetch()}>Повторить</button></p>}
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
    {expanded && !selected && news.hasNextPage && <button className="news-action" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Загрузка…' : 'Показать ещё'}</button>}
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
    {item.card && <img loading="lazy" decoding="async" fetchPriority="low" alt="" src={`/design-system/news/${item.card.cover}-${onClick ? 480 : 960}.webp`} />}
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
    <button className="news-action primary" onClick={() => openDialog(dialog.current)}>
      {saved ? 'Событие сохранено' : 'Сохранить событие'}
    </button>
    <dialog className="news-dialog" ref={dialog} aria-label={item.title}>
      <img loading="lazy" decoding="async" fetchPriority="low" alt="" src={`/design-system/news/${card.cover}-960.webp`} />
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
