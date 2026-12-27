import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ScheduleItem } from '../../../entities/schedule';
import { academic, type Api } from '../model/learning';

type Props = {
  initialDay?: string;
  api: Api;
  days: { key: string; label: string; date: number }[];
  lessons: ScheduleItem[];
  loading: boolean;
  today: string;
  groupCode: string;
  shift: (delta: number) => void;
  attend: (scheduleId: number) => void;
};

export function TeacherCalendar({ initialDay, api, days, lessons, today, groupCode, shift, attend, loading }: Props) {
  const [weekday, select] = useState(() => days.findIndex(d => d.key === (initialDay ?? today)));
  const period = new Intl.DateTimeFormat('ru-RU', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  const [daily, setDaily] = useState(() => !!initialDay || window.innerWidth < 760);
  const [editing, edit] = useState<number>();
  const selected = days[weekday]?.key ?? days[0].key;
  const visible = daily ? days.filter(d => d.key === selected) : days;
  const slots = [...new Set(lessons.filter(item => days.some(day => day.key === item.date)).map(item => item.startsAt.slice(0, 5)))].sort();
  const lessonCount = (count: number) => {
    const form = new Intl.PluralRules('ru').select(count);
    return `${count} ${form === 'one' ? 'занятие' : form === 'few' ? 'занятия' : 'занятий'}`;
  };
  return <section className={daily ? 'teacher-calendar is-daily' : 'teacher-calendar is-weekly'}>
    <header className="teacher-calendar-controls">
      <div><h2>Расписание</h2></div>
      <section className="teacher-calendar-switch">
      <button aria-pressed={daily} onClick={() => setDaily(true)}>День</button>
      <button aria-pressed={!daily} onClick={() => setDaily(false)}>Неделя</button>
      </section>
      <button aria-label="Предыдущая неделя" onClick={() => shift(-1)}><ArrowLeft size={17} /></button>
      <b>{period.formatRange(new Date(days[0].key), new Date(days[6].key))}</b>
      <button aria-label="Следующая неделя" onClick={() => shift(1)}><ArrowRight size={17} /></button>
      <button className="teacher-today-button" onClick={() => { shift(0); select((new Date(today).getUTCDay() + 6) % 7); setDaily(true); }}>Сегодня</button>
    </header>
    <div className="teacher-calendar-days">{days.map((d, index) =>
      <button key={d.key} className={selected === d.key ? 'is-selected' : ''}
        onClick={() => { select(index); setDaily(true); }}>
        <span>{d.label}</span><b>{d.date}</b>
      </button>)}</div>
    {loading ? (api.error ? null : <p>Загрузка расписания…</p>) : <>
    {!daily && <div className="teacher-week-grid" role="table" aria-label="Расписание на неделю">
      <div className="teacher-week-grid__header" role="row"><span role="columnheader">Время</span>{days.map(day => <span role="columnheader" key={day.key} className={day.key === today ? 'is-today' : ''}>{day.label}<b>{day.date}</b></span>)}</div>
      {slots.length ? slots.map(slot => <div className="teacher-week-grid__row" role="row" key={slot}>
        <span className="teacher-week-grid__time" role="rowheader">{slot}</span>
        {days.map((day, index) => <div className={day.key === today ? 'teacher-week-grid__cell is-today' : 'teacher-week-grid__cell'} role="cell" key={day.key}>
          {lessons.filter(item => item.date === day.key && item.startsAt.slice(0, 5) === slot).map(item => <button key={item.id} className="teacher-week-grid__event" onClick={() => { select(index); setDaily(true); }}>
            {item.lessonType && <small>{item.lessonType}</small>}<b>{item.subject}</b><span>{item.room || 'Аудитория не указана'}</span><small>{item.groupCode} · {item.startsAt.slice(0, 5)}–{item.endsAt.slice(0, 5)}</small>
          </button>)}
        </div>)}
      </div>) : <p className="teacher-week-grid__empty">На этой неделе занятий нет</p>}
    </div>}
    <div className={daily ? 'lesson-grid daily' : 'lesson-grid teacher-week-list'}>
      {visible.map(d => {
        const items = lessons.filter(item => item.date === d.key);
        return <section key={d.key}>
          <div className="teacher-calendar-day-heading"><strong>{new Date(`${d.key}T12:00:00Z`).toLocaleDateString('ru-RU', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })}</strong><span>{lessonCount(items.length)}</span></div>
          {!items.length && <p>Нет занятий</p>}
          {items.map(item => <article key={item.id}>
            <div className="teacher-calendar-lesson-time"><b>{item.startsAt.slice(0, 5)}</b><small>{item.endsAt.slice(0, 5)}</small></div>
            <div className="teacher-calendar-lesson-info"><b>{item.subject}</b><small>{item.groupCode}{item.lessonType ? ` · ${item.lessonType}` : ''}</small><span>{item.room || 'Аудитория не указана'}</span></div>
            <div className="teacher-calendar-lesson-actions">
            {editing === item.id ? <form onSubmit={async e => {
              e.preventDefault();
              const room = String(new FormData(e.currentTarget).get('room')).trim();
              if (room && await api.save(academic + '/schedule/' + item.id + '/room-override', { room }, 'PUT')) edit(undefined);
            }}>
              <label>Новая аудитория<input required name="room" maxLength={128} pattern=".*\S.*" defaultValue={item.room ?? ''} /></label>
              <button disabled={api.busy}>Сохранить</button>
              <button type="button" onClick={() => edit(undefined)}>Отмена</button>
            </form> : <button onClick={() => edit(item.id)}>Изменить аудиторию</button>}
            {item.date === today && item.groupCode === groupCode && <button onClick={() => attend(item.id)}>Посещаемость</button>}
            </div>
          </article>)}
        </section>;
      })}
    </div></>}
  </section>;
}
