import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { shiftDay, universityTime } from '../model/calendar';
import type { Api } from '../model/learning';
import {
  portalListQuizzes, portalListResults, portalListThreads, portalReadNotice,
  type PortalNotice, type FinalResult,
} from '../../../shared/api/academic.generated';
import { ArrowRight } from 'lucide-react';
import { Artwork } from '../../../shared/ui';
import './inbox.css';

export type NoticeDestination =
  | { kind: 'thread' | 'quiz'; id: number }
  | { kind: 'result'; result: FinalResult };

type InboxProps = {
  api: Api;
  groupId: number;
  teacher: boolean;
  onOpen: (target: NoticeDestination) => void;
  items?: PortalNotice[];
  close?: () => void;
  settings?: () => void;
};

export function InboxDialog({ mobile, home, close, ...props }: InboxProps & { mobile: boolean; home: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    if (mobile) dialog.show();
    else dialog.showModal();
    // Keep initial focus on the dialog so Tab reaches the back button first.
    dialog.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('keydown', escape);
      dialog.close();
    };
  }, [mobile]);
  return <dialog className={home ? 'uf-inbox-dialog' : 'uf-inbox-dialog uf-inbox-section'} ref={ref} aria-label="Уведомления"
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <Notifications {...props} close={close} />
  </dialog>;
}

export function Notifications({ api, groupId, teacher, onOpen, items, close, settings }: InboxProps) {
  const [unreadOnly, filterUnread] = useState(false);
  const unread = items?.filter(item => !item.readAt) ?? [];
  const today = universityTime(new Date()).day;
  const yesterday = shiftDay(today, -1);
  const groups = new Map<string, PortalNotice[]>();
  for (const item of unreadOnly ? unread : items ?? []) {
    const { day } = universityTime(new Date(item.createdAt));
    if (!groups.has(day)) groups.set(day, []);
    groups.get(day)!.push(item);
  }
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), [groupId]);
  async function openTarget(target: NonNullable<PortalNotice['target']>) {
    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;
    await api.run(async () => {
      // Read through the current membership on every click, including previously read notices.
      const { kind, id } = target;
      try {
        if (kind === 'thread') {
          const threads = await portalListThreads({ groupId }, api.token, signal);
          if (!signal.aborted && threads.some(row => row.id === id)) return onOpen({ kind, id });
        } else if (kind === 'quiz' && !teacher) {
          const quizzes = await portalListQuizzes({ groupId }, api.token, signal);
          if (!signal.aborted && quizzes.some(row => row.id === id)) return onOpen({ kind, id });
        } else if (kind === 'result' && !teacher) {
          const results = await portalListResults({ groupId }, api.token, signal);
          const result = results.find(row => row.id === id);
          if (!signal.aborted && result) return onOpen({ kind, result });
        }
        if (!signal.aborted) throw new Error('Объект недоступен или удалён.');
      } catch (error) {
        if (!signal.aborted) throw error;
      }
    }, '', false);
  }
  async function readAll() {
    await api.run(async () => {
      try {
        for (const { id } of unread) {
          await portalReadNotice({ groupId, body: { id } }, api.token);
        }
      } catch (error) {
        // Earlier requests may already have changed readAt.
        api.retry();
        throw error;
      }
    }, 'Все уведомления прочитаны');
  }
  return (
    <section className="uf-inbox">
      <header>
        <h2>Уведомления</h2>
        {close && <button aria-label="Закрыть уведомления" onClick={close}>
          <img alt="" src="/design-system/inbox/close.svg" />
        </button>}
      </header>
      <section className="uf-inbox-tools">
        <div className="student-schedule__view-switch">
          {['Все', 'Непрочитанные'].map((label, index) => (
            <button key={label} aria-pressed={unreadOnly === !!index}
              className={unreadOnly === !!index ? 'is-selected' : ''} onClick={() => filterUnread(!!index)}>
              {label}
            </button>
          ))}
        </div>
        <div>
          <span>{items ? (unread.length ? 'Новых: ' + unread.length : 'Нет непрочитанных') : 'Загрузка…'}</span>
          {!!unread.length && <button disabled={api.busy} onClick={readAll}>Прочитать все</button>}
          {settings && <button onClick={settings}>Настройки</button>}
        </div>
      </section>
      {api.error && <p role="alert">{api.error} <button onClick={api.retry}>Повторить</button></p>}
      {items && !groups.size && <section className="uf-inbox-empty">
        <img alt="" src="/design-system/inbox/empty.svg" />
        <h2>{unreadOnly ? 'Все прочитано' : 'Уведомлений пока нет'}</h2>
        {unreadOnly && <>
          <p>Новых уведомлений пока нет. Все предыдущие уведомления доступны во вкладке «Все».</p>
          <button onClick={() => filterUnread(false)}>Все уведомления</button>
        </>}
      </section>}
      {[...groups].sort(([a], [b]) => b.localeCompare(a)).map(([day, rows]) => (
        <section key={day} className="uf-inbox-day">
          <h2>{day === today ? 'Сегодня' : day === yesterday ? 'Вчера' : new Date(day).toLocaleDateString('ru-RU')}</h2>
          {rows.map(item => (
            <article key={item.id}>
              <span className="uf-inbox-icon" aria-hidden="true">
                {item.target?.kind === 'quiz' && <Artwork name="test" />}
                {item.target?.kind === 'result' && <span className="uf-inbox-medal" />}
                {item.target?.kind === 'thread' && <span className="uf-inbox-chat" />}
                {!item.target && <img src="/design-system/inbox/note.svg" alt="" />}
              </span>
              <div>
                {item.target && (!teacher || item.target.kind === 'thread') ?
                  <button className="uf-inbox-target" disabled={api.busy} onClick={() => openTarget(item.target!)}>
                    <strong>{item.body}</strong>
                    <ArrowRight size={18} aria-hidden="true" />
                  </button> : <strong>{item.body}</strong>}
                <small>{universityTime(new Date(item.createdAt)).time.slice(0, 5)}</small>
                {!item.readAt && <button disabled={api.busy} aria-label={'Отметить прочитанным: ' + item.body}
                  onClick={() => api.run(() => portalReadNotice({ groupId, body: { id: item.id } }, api.token))}>Отметить прочитанным</button>}
              </div>
            </article>
          ))}
        </section>
      ))}
    </section>
  );
}
