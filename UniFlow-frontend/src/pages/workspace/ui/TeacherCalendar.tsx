import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ScheduleItem } from '../../../entities/schedule';
import { academic, type Api } from '../model/learning';

type Props = {
  api: Api;
  days: { key: string; label: string; date: number }[];
  lessons: ScheduleItem[];
  today: string;
  shift: (delta: number) => void;
  attend: () => void;
};

export function TeacherCalendar({ api, days, lessons, today, shift, attend }: Props) {
  const [day, select] = useState(today);
  const [daily, setDaily] = useState(() => window.innerWidth < 760);
  const [editing, edit] = useState<number>();
  const selected = days.some(d => d.key === day) ? day : days[0].key;
  const visible = daily ? days.filter(d => d.key === selected) : days;
  return <section className="teacher-calendar">
    <header className="teacher-calendar-controls">
      <div><h2>Расписание</h2></div>
      <button aria-pressed={daily} onClick={() => setDaily(true)}>День</button>
      <button aria-pressed={!daily} onClick={() => setDaily(false)}>Неделя</button>
      <button aria-label="Предыдущая неделя" onClick={() => shift(-1)}><ArrowLeft size={17} /></button>
      <b>{days[0].key} — {days[6].key}</b>
      <button aria-label="Следующая неделя" onClick={() => shift(1)}><ArrowRight size={17} /></button>
      <button onClick={() => { shift(0); select(today); }}>Сегодня</button>
    </header>
    <div className="teacher-calendar-days">{days.map(d =>
      <button key={d.key} className={selected === d.key ? 'is-selected' : ''}
        onClick={() => { select(d.key); setDaily(true); }}>
        <span>{d.label}</span><b>{d.date}</b>
      </button>)}</div>
    <div className={daily ? 'lesson-grid daily' : 'lesson-grid'}>
      {visible.map(d => {
        const items = lessons.filter(item => item.date === d.key);
        return <section key={d.key}>
          <strong>{d.label}, {d.date}</strong>
          {!items.length && <p>Нет занятий</p>}
          {items.map(item => <article key={item.id}>
            <small>{item.startsAt.slice(0, 5)}–{item.endsAt.slice(0, 5)}</small>
            <b>{item.subject}</b>
            <span>{item.groupCode} · {item.room || 'Аудитория не указана'}</span>
            {editing === item.id ? <form onSubmit={async e => {
              e.preventDefault();
              const room = String(new FormData(e.currentTarget).get('room')).trim();
              if (room && await api.save(academic + '/schedule/' + item.id + '/room-override', { room }, 'PUT')) edit(undefined);
            }}>
              <label>Новая аудитория<input required name="room" maxLength={128} pattern=".*\S.*" defaultValue={item.room ?? ''} /></label>
              <button disabled={api.busy}>Сохранить</button>
              <button type="button" onClick={() => edit(undefined)}>Отмена</button>
            </form> : <button onClick={() => edit(item.id)}>Изменить аудиторию</button>}
            <button onClick={attend}>Посещаемость</button>
          </article>)}
        </section>;
      })}
    </div>
  </section>;
}
