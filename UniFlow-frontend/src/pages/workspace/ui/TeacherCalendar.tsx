import { RowArrow } from '../../../shared/ui/RowArrow';
import { useState } from 'react';
import { useData } from '../model/learning';
import { getAttendanceHistory, setScheduleRoomOverride, clearScheduleRoomOverride } from '../../../shared/api/academic.generated';
import { RoomChange } from './ScheduleDetails';
import { StudentDialog } from './StudentDialog';
import { LessonArt } from './LessonArt';
import type { ScheduleItem } from '../../../entities/schedule';
import type { Api } from '../model/learning';

type Props = {
  initialDay?: string;
  api: Api;
  days: { key: string; label: string; date: number }[];
  lessons: ScheduleItem[];
  loading: boolean;
  today: string;
  groupCode: string;
  shift: (delta: number) => void;
  students?: number;
  time: string;
  openGroup: (code: string) => void;
  materials: (lesson: ScheduleItem) => void;
  history: (lesson?: ScheduleItem) => void;
  attend: (lesson: ScheduleItem) => void;
};

export function TeacherCalendar({ initialDay, api, days, lessons, today, groupCode, shift, attend, loading, students, time, openGroup, materials, history }: Props) {
  const [weekday, select] = useState(() => days.findIndex(d => d.key === (initialDay ?? today)));
  const period = new Intl.DateTimeFormat('ru-RU', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  const [daily, setDaily] = useState(() => !!initialDay || window.innerWidth <= 900);
  const [editing, edit] = useState<ScheduleItem>();
  const [change, showChange] = useState<ScheduleItem>();
  const [detail, showDetail] = useState<number>();
  const [agenda, showAgenda] = useState(false);
  const item = lessons.find(row => row.id === detail);
  const past = item && (item.date < today || (item.date === today && item.endsAt <= time));
  const historyData = useData(api, past && item.groupCode === groupCode ? groupCode : '',
    signal => getAttendanceHistory({ groupCode, includeOpen: true }, api.token, signal));
  const session = historyData?.find(row => row.scheduleId === detail);
  const current = (item: ScheduleItem) => item.date === today && item.startsAt <= time && time < item.endsAt;
  const live = lessons.find(item => current(item) && item.groupCode === groupCode);
  const selected = days[weekday]?.key ?? days[0].key;
  const dayItems = lessons.filter(item => item.date === selected);
  const groups = new Map(dayItems.map(item => [item.groupCode, item]));
  const dayName = (key: string) => new Date(key).toLocaleDateString('ru-RU', {
    timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long',
  });
  const visible = daily ? days.filter(d => d.key === selected) : days;
  const slotFor = (item: ScheduleItem) => /экзамен|пересдач|консультац|exam|consultation/i.test(item.lessonType ?? '')
    ? 'Сессия' : item.startsAt.slice(0, 5);
  const slots = [...new Set(lessons.map(slotFor))].sort();
  const lessonCount = (count: number) => {
    const form = new Intl.PluralRules('ru').select(count);
    if (daily) return count + ' ' + (form === 'one' ? 'пара' : form === 'few' ? 'пары' : 'пар');
    return `${count} ${form === 'one' ? 'занятие' : form === 'few' ? 'занятия' : 'занятий'}`;
  };
  if (item && !editing) return <section className="teacher-card lesson-detail">
    <header><button className="teacher-back" onClick={() => showDetail(undefined)}>← Назад</button>
      <h2>{past ? 'Прошедшее занятие' : 'Занятие'}</h2></header>
    <h3>{item.subject}</h3>
    <p>{[item.lessonType, item.groupCode].filter(Boolean).join(' · ')}</p>
    <p>{dayName(item.date)} · {item.startsAt.slice(0, 5)}–{item.endsAt.slice(0, 5)}</p>
    <p>{item.room ? 'Ауд. ' + item.room : 'Аудитория не указана'}</p>
    {item.groupCode === groupCode && students !== undefined && <p>Студентов в группе · {students}</p>}
    {current(item) && <><strong>Идёт сейчас</strong>
      <button className="ar-primary" disabled={api.busy} onClick={() => attend(item)}>Открыть QR</button></>}
    {past && item.groupCode === groupCode && (!historyData ? !api.error && <p role="status">Загрузка отметок…</p> :
      session ? <>
        <strong>{session.state === 'closed' ? 'Перекличка завершена' : 'Перекличка открыта'}</strong>
        {session.presentCount != null && <p>Присутствовали · {session.presentCount}</p>}
        <button className="ar-primary" onClick={() => history(item)}>Посмотреть отметки</button>
      </> : <p>Нет данных о перекличке</p>)}
    <button className="tc-secondary" onClick={() => materials(item)}>К материалам курса</button>
    {item.groupCode === groupCode && <button className="tc-secondary" onClick={() => history()}>История занятий</button>}
    <button className="tc-secondary" onClick={() => { showDetail(undefined); showAgenda(true); }}>Расписание занятий</button>
    <button className="tc-secondary" onClick={() => edit(item)}>Изменить аудиторию</button>
  </section>;
  if (agenda && !editing) return <section className="teacher-card lesson-detail">
    <header><button className="teacher-back" onClick={() => showAgenda(false)}>← Назад</button><h2>Расписание занятий</h2></header>
    <h3>{dayName(selected)}</h3>
    {dayItems.map(row => <button key={row.id} className="tc-entry" onClick={() => showDetail(row.id)}>
      <span>{row.subject} · {row.groupCode}<small>{[row.startsAt.slice(0,5) + '–' + row.endsAt.slice(0,5), row.lessonType, row.room].filter(Boolean).join(' · ')}</small></span>
    </button>)}
    <button className="tc-secondary" onClick={() => showAgenda(false)}>Расписание на день</button>
  </section>;
  return <section className={daily ? 'teacher-calendar is-daily' : 'teacher-calendar is-weekly'}>
    <header className="teacher-calendar-controls">
      <div><h2>Расписание</h2></div>
      <section className="teacher-calendar-switch">
      <button aria-pressed={daily} onClick={() => setDaily(true)}>День</button>
      <button aria-pressed={!daily} onClick={() => setDaily(false)}>Неделя</button>
      </section>
      <button aria-label="Предыдущая неделя" onClick={() => shift(-1)}><img alt="" src="/design-system/schedule/prev.svg" /></button>
      <b><span>{period.formatRange(new Date(days[0].key), new Date(days[6].key))}</span>
        {daily && <span>{dayName(selected)}</span>}<img alt="" src="/design-system/schedule/calendar.svg" /></b>
      <button aria-label="Следующая неделя" onClick={() => shift(1)}><img alt="" src="/design-system/schedule/next.svg" /></button>
      <button className="teacher-today-button" onClick={() => { shift(0); select((new Date(today).getUTCDay() + 6) % 7); setDaily(true); }}>Сегодня</button>
      {!daily && live && <button className="calendar-qr" disabled={api.busy} onClick={() => attend(live)}>Открыть QR · {live.groupCode}</button>}
    </header>
    <div className="teacher-calendar-days">{days.map((d, index) =>
      <button key={d.key} aria-pressed={daily && selected === d.key} className={selected === d.key ? 'is-selected' : ''}
        onClick={() => { select(index); setDaily(true); }}>
        <span>{d.label}</span><b>{d.date}</b>{lessons.some(item => item.date === d.key) && <i />}
      </button>)}</div>
    {loading ? (api.error ? null : <p>Загрузка расписания…</p>) : <>
    {!daily && <div className="teacher-week-grid" role="table" aria-label="Расписание на неделю">
      <div className="teacher-week-grid__header" role="row"><span role="columnheader" aria-label="Время" />{days.map(day => <span role="columnheader" key={day.key} className={day.key === today ? 'is-today' : ''}>{day.label}<b>{day.date}</b></span>)}</div>
      {slots.length ? slots.map(slot => <div className="teacher-week-grid__row" role="row" key={slot}>
        <span className="teacher-week-grid__time" role="rowheader">{slot}{slot !== 'Сессия' && <small>{lessons.find(item => slotFor(item) === slot)?.endsAt.slice(0, 5)}</small>}</span>
        {days.map((day, index) => <div className={day.key === today ? 'teacher-week-grid__cell is-today' : 'teacher-week-grid__cell'} role="cell" key={day.key}>
          {lessons.filter(item => item.date === day.key && slotFor(item) === slot).map(item => <button key={item.id} className="teacher-week-grid__event"
            data-live={current(item)} data-changed={item.roomChanged}
            onClick={() => { if (item.roomChanged) showChange(item); else { select(index); setDaily(true); } }}>
            <small>{current(item) ? 'Идёт сейчас' : item.roomChanged ? 'Ауд. изменена' : item.lessonType}</small><b>{item.subject}</b><span>{item.room || 'Аудитория не указана'}</span><small>{item.groupCode}{slot === 'Сессия' && ` · ${item.startsAt.slice(0,5)}–${item.endsAt.slice(0,5)}`}{(current(item) || item.roomChanged) && item.lessonType && ` · ${item.lessonType}`}</small>
          </button>)}
        </div>)}
      </div>) : <p className="teacher-week-grid__empty">На этой неделе занятий нет</p>}
    </div>}
    <div className={daily ? 'lesson-grid daily' : 'lesson-grid teacher-week-list'}>
      {visible.map(d => {
        const items = lessons.filter(item => item.date === d.key);
        return <section key={d.key}>
          <div className="teacher-calendar-day-heading"><strong>{dayName(d.key)}</strong><span>{lessonCount(items.length)}</span></div>
          {!items.length && <p>Нет занятий</p>}
          {items.map(item => <article key={item.id} data-changed={item.roomChanged}>
            <div className="teacher-calendar-lesson-time"><b>{item.startsAt.slice(0, 5)}</b><small>{item.endsAt.slice(0, 5)}</small></div>
            <button className="teacher-calendar-lesson-info" aria-label={`Занятие · ${item.subject} · ${item.room ?? ''}`}
              onClick={() => showDetail(item.id)}>
              <b>{item.subject}</b><small>{item.groupCode}{item.lessonType && ' · ' + item.lessonType}</small>
              <span>{item.room || 'Аудитория не указана'}</span>
            </button>
            {/баз[аы] данных/i.test(item.subject)
              ? <img alt="" width="40" height="40" src="/design-system/teacher/database.svg" />
              : <LessonArt subject={item.subject} />}
            {item.roomChanged && <button className="room-tag" onClick={() => showChange(item)}>Аудитория изменена</button>}
            {current(item) && <div className="teacher-calendar-lesson-actions">
              <div><span>Идёт сейчас</span>{item.groupCode === groupCode && students !== undefined &&
                <small>{students} {({ one: 'студент', few: 'студента' } as Record<string, string>)[new Intl.PluralRules('ru').select(students)] ?? 'студентов'}</small>}</div>
              <button disabled={api.busy} onClick={() => attend(item)}>Открыть QR</button>
            </div>}
          </article>)}
        </section>;
      })}
    </div>
    {daily && dayItems.length > 0 && <aside>
      {dayItems.filter(item => item.roomChanged).map(item => <button key={item.id} onClick={() => showChange(item)}>
        <img src="/design-system/schedule/alert.svg" alt="" />
        <span>Аудитория изменена<small>{item.groupCode} · {item.startsAt.slice(0, 5)} · {item.room}</small></span>
      </button>)}
      <section><h2>{selected === today ? 'Группы сегодня' : 'Группы на этот день'}</h2>
        {[...groups].map(([code, item]) => <button key={code} onClick={() => openGroup(code)}>
          <LessonArt subject={item.subject} /><span>{code}<small>{item.subject}</small></span>
          <RowArrow />
        </button>)}
      </section>
    </aside>}</>}
    {change && <RoomChange item={change} teacher close={() => showChange(undefined)} />}
    {editing && <StudentDialog name="room-change" label="Изменить аудиторию" close={() => edit(undefined)}>
      <h2>{editing.subject} · {editing.groupCode}</h2>
      <form onSubmit={async event => {
        event.preventDefault();
        const room = String(new FormData(event.currentTarget).get('room')).trim();
        if (!room) return;
        const scheduleId = editing.id;
        const restore = editing.roomChanged && room === editing.originalRoom;
        if (await api.run(() => restore ? clearScheduleRoomOverride({ scheduleId }, api.token)
          : setScheduleRoomOverride({ scheduleId, body: { room } }, api.token))) edit(undefined);
      }}>
        <label>Новая аудитория<input required name="room" maxLength={128} pattern=".*\S.*" defaultValue={editing.room ?? ''} /></label>
        {api.error && <p role="alert">{api.error}</p>}
        <button className="dialog-primary" disabled={api.busy}>Сохранить</button>
        {editing.roomChanged && <button type="button" disabled={api.busy} onClick={async () => {
          if (await api.run(() => clearScheduleRoomOverride({ scheduleId: editing.id }, api.token))) edit(undefined);
        }}>Вернуть исходную аудиторию</button>}
        <button type="button" onClick={() => edit(undefined)}>Отмена</button>
      </form>
    </StudentDialog>}
  </section>;
}
