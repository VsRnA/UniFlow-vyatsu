import type { ReactNode } from 'react';

export type ScheduleDayChipProps = {
  label: string;
  date: string | number;
  selected?: boolean;
  today?: boolean;
  empty?: boolean;
  onClick?: () => void;
};

export function ScheduleDayChip({ label, date, selected = false, today = false, empty = false, onClick }: ScheduleDayChipProps) {
  return (
    <button
      type="button"
      className={['uf-schedule-day', selected ? 'uf-schedule-day--selected' : '', today ? 'uf-schedule-day--today' : '', empty ? 'uf-schedule-day--empty' : ''].filter(Boolean).join(' ')}
      aria-pressed={selected}
      disabled={empty}
      onClick={onClick}
    >
      <span className="uf-schedule-day__label">{label}</span>
      <span className="uf-schedule-day__date">{date}</span>
    </button>
  );
}

export type ScheduleEventState = 'default' | 'current' | 'changed' | 'exam' | 'cancelled';
export type ScheduleEventProps = {
  title: string;
  time: string;
  place?: string;
  teacher?: string;
  state?: ScheduleEventState;
  trailing?: ReactNode;
  onClick?: () => void;
};

export function ScheduleEvent({ title, time, place, teacher, state = 'default', trailing, onClick }: ScheduleEventProps) {
  return (
    <article className={`uf-schedule-event uf-schedule-event--${state}`}>
      <div className="uf-card__header">
        <span className="uf-schedule-event__time">{time}</span>
        {trailing}
      </div>
      <h3 className="uf-schedule-event__title">{title}</h3>
      <div className="uf-schedule-event__meta">
        {teacher && <span>{teacher}</span>}
        {place && <span>{place}</span>}
      </div>
      {onClick && <button className="uf-schedule-event__open" type="button" onClick={onClick} aria-label={`Открыть занятие: ${title}`} />}
    </article>
  );
}

export type CurrentLessonProps = {
  title: string;
  teacher?: string;
  time: string;
  place: string;
  state?: 'upcoming' | 'current' | 'finished';
  actionLabel?: string;
  actionHint?: string;
  action?: ReactNode;
  artwork?: ReactNode;
};

export function CurrentLesson({ title, teacher, time, place, state = 'current', actionLabel, actionHint, action, artwork }: CurrentLessonProps) {
  const status = state === 'current' ? 'Идёт сейчас' : state === 'upcoming' ? 'Следующая пара' : 'Завершено';
  return (
    <article className="uf-current-lesson">
      <div className="uf-current-lesson__top">
        <span className="uf-current-lesson__status">{status}</span>
        {artwork}
      </div>
      <div>
        <h2 className="uf-current-lesson__title">{title}</h2>
        {teacher && <p className="uf-current-lesson__teacher">{teacher}</p>}
      </div>
      <div className="uf-current-lesson__details">
        <span className="uf-current-lesson__detail"><small>Время</small>{time}</span>
        <span className="uf-current-lesson__detail"><small>Место</small>{place}</span>
      </div>
      {(action || actionLabel) && <div className="uf-current-lesson__action">
        <span className="uf-current-lesson__action-label">{actionLabel}{actionHint && <small>{actionHint}</small>}</span>
        {action}
      </div>}
    </article>
  );
}

export type FilterOption = { id: string; label: string; count?: number };
export function FilterBar({ options, selected, onSelect, className = '' }: { options: FilterOption[]; selected: string; onSelect: (id: string) => void; className?: string }) {
  return <div className={['uf-filter-bar', className].filter(Boolean).join(' ')} role="group" aria-label="Фильтры">
    {options.map((option) => <button key={option.id} className="uf-filter-chip" type="button" aria-pressed={selected === option.id} onClick={() => onSelect(option.id)}>
      {option.label}{option.count !== undefined && <span>{option.count}</span>}
    </button>)}
  </div>;
}

export function Tabs({ items, selected, onSelect, label = 'Разделы', className = '' }: { items: FilterOption[]; selected: string; onSelect: (id: string) => void; label?: string; className?: string }) {
  return <div className={['uf-tabs', className].filter(Boolean).join(' ')} role="tablist" aria-label={label}>
    {items.map((item) => <button key={item.id} className="uf-tabs__item" type="button" role="tab" aria-selected={selected === item.id} onClick={() => onSelect(item.id)}>{item.label}{item.count !== undefined && <span>{item.count}</span>}</button>)}
  </div>;
}
