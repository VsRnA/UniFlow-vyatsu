import { useEffect, useRef, useState } from 'react';
import { NotificationFilters, SearchField } from '../../../shared/ui/NotificationKit';
import { notices, searchWorkspace, shortcuts, type Entry } from '../model/inbox';
import './student-inbox.css';

const asset = (name: string) => '/design-system/inbox/' + name + '.svg';
const layers: Record<string, string[]> = {
  chat: ['chat', 'mint'],
  clock: ['clock', 'alert'],
  medal: ['left', 'right', 'medal'],
  lab: ['flask', 'terminal'],
};

function Icon({ name }: { name: string }) {
  return (
    <span className={'inbox-icon icon-' + name}>
      <span>
        {(layers[name] ?? [name]).map((part) => (
          <img key={part} src={asset(part)} alt="" />
        ))}
      </span>
    </span>
  );
}

type Visit = (target: string) => void;

function Row({ entry, onOpen, course = false }: { entry: Entry; onOpen: Visit; course?: boolean }) {
  return (
    <button
      className={'inbox-row' + (course ? ' is-course' : '') + (entry.due ? ' is-task' : '')}
      onClick={() => onOpen(entry.target)}
    >
      <Icon name={entry.icon} />
      <span className="inbox-copy">
        <b>{entry.title}</b>
        <span>{entry.meta}</span>
        {entry.badge && <span className="inbox-badge">{entry.badge}</span>}
        {entry.detail && <span>{entry.detail}</span>}
      </span>
      {entry.due ? (
        <span className="inbox-date">
          <b>{entry.due}</b>
          {entry.time}
        </span>
      ) : (
        <span className="inbox-arrow">→</span>
      )}
    </button>
  );
}

function Empty({ search, reset }: { search: boolean; reset: () => void }) {
  return (
    <section className="inbox-empty">
      <Icon name={search ? 'empty' : 'award'} />
      <h2>{search ? 'Ничего не найдено' : 'Все прочитано'}</h2>
      <div>
        {search
          ? 'Проверьте написание или попробуйте другой запрос. Поиск учитывает только доступные вам материалы.'
          : 'Новых уведомлений пока нет. Все предыдущие уведомления доступны во вкладке «Все».'}
      </div>
      <button onClick={reset}>{search ? 'Очистить запрос' : 'Все уведомления'}</button>
    </section>
  );
}

type NoticeProps = { unread: string[]; setUnread: (ids: string[]) => void; onOpen: Visit };
function Notifications({ unread, setUnread, onOpen }: NoticeProps) {
  const [filter, setFilter] = useState('all');
  const count = unread.length;
  return (
    <>
      <section className="inbox-controls">
        <NotificationFilters
          items={[
            { id: 'all', label: 'Все' },
            { id: 'new', label: 'Непрочитанные' },
          ]}
          selected={filter}
          onSelect={setFilter}
        />
        <div className="inbox-actions">
          {count ? (
            <>
              <span>
                {count} <span className="inbox-long">{count === 1 ? 'непрочитанное' : 'непрочитанных'}</span>
                <span className="inbox-short">{count === 1 ? 'новое' : 'новых'}</span>
              </span>
              <button onClick={() => setUnread([])}>Прочитать все</button>
            </>
          ) : (
            <span>Нет непрочитанных</span>
          )}
          <button onClick={() => onOpen('Настройки')}>Настройки</button>
        </div>
      </section>
      <div className="inbox-list">
        {filter === 'new' && !count && <Empty search={false} reset={() => setFilter('all')} />}
        {['Сегодня', 'Вчера'].map((day, index) => {
          const rows = notices
            .slice(index * 3, index * 3 + 3)
            .filter((item) => filter === 'all' || unread.includes(item.title));
          if (!rows.length) return null;
          return (
            <section key={day}>
              <h2>{day}</h2>
              {rows.map((item) => (
                <Row
                  key={item.title}
                  entry={{ ...item, badge: unread.includes(item.title) ? 'Новое' : undefined }}
                  onOpen={(target) => {
                    setUnread(unread.filter((id) => id !== item.title));
                    onOpen(target);
                  }}
                />
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}

function Search({ onOpen, mobile }: { onOpen: Visit; mobile: boolean }) {
  const [query, setQuery] = useState('');
  const field = useRef<HTMLDivElement>(null);
  useEffect(() => {
    field.current?.querySelector('input')?.focus();
  }, []);
  const groups = searchWorkspace(query);
  const count = query.trim() ? groups.reduce((sum, group) => sum + group.items.length, 0) : 0;
  const plural = new Intl.PluralRules('ru').select(count);
  const summary =
    'Найдено ' +
    count +
    ' ' +
    (plural === 'one' ? 'результат' : plural === 'few' ? 'результата' : 'результатов');
  return (
    <>
      <div className="inbox-field" ref={field}>
        <SearchField
          value={query}
          onChange={setQuery}
          leading={<img src={asset('search')} alt="" />}
          trailing={
            query && (
              <button
                aria-label="Очистить запрос"
                onClick={() => {
                  setQuery('');
                  field.current?.querySelector('input')?.focus();
                }}
              >
                <img src={asset('clear')} alt="" />
              </button>
            )
          }
        />
        {mobile && count > 0 && <div>{summary}</div>}
      </div>
      <div className="inbox-results">
        {!query.trim() ? (
          <>
            <section>
              <h2>Недавние запросы</h2>
              {['Базы данных', 'Английский язык'].map((title) => (
                <Row
                  key={title}
                  entry={{ title, icon: 'recent', meta: 'Недавний запрос', target: title }}
                  onOpen={setQuery}
                />
              ))}
            </section>
            <section className="inbox-quick">
              <h2>Что можно найти</h2>
              <div>
                Курсы, задания, учебные материалы, расписание и статьи справки, доступные вам в UniFlow.
              </div>
              {shortcuts.map((item) => (
                <Row key={item.title} entry={item} onOpen={onOpen} />
              ))}
            </section>
          </>
        ) : count ? (
          <>
            {!mobile && <div>{summary}</div>}
            {groups.map((group) => (
              <section key={group.title}>
                <h2>
                  {group.title}
                  <span>{group.items.length}</span>
                </h2>
                {group.items.map((item) => (
                  <Row key={item.title} entry={item} course={group.title === 'Курсы'} onOpen={onOpen} />
                ))}
              </section>
            ))}
          </>
        ) : mobile ? (
          <Empty search reset={() => setQuery('')} />
        ) : (
          <>
            <h2>Ничего не найдено</h2>
            <div>Попробуйте изменить запрос.</div>
          </>
        )}
      </div>
    </>
  );
}

export function StudentInbox({
  search,
  mobile,
  onClose,
  ...props
}: NoticeProps & { search: boolean; mobile: boolean; onClose: () => void }) {
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [onClose]);
  const title = search ? 'Поиск' : 'Уведомления';
  return (
    <div className="inbox" onClick={onClose}>
      <div
        className={search ? 'inbox-search' : 'inbox-panel'}
        role="dialog"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        {(mobile || !search) && (
          <header>
            {title}
            <button aria-label="Закрыть" onClick={onClose}>
              <img src={asset(mobile ? 'back' : 'close')} alt="" />
            </button>
          </header>
        )}
        {search ? <Search mobile={mobile} onOpen={props.onOpen} /> : <Notifications {...props} />}
      </div>
    </div>
  );
}
