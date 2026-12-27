import { Artwork } from '../../../shared/ui';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import type { ScheduleItem } from '../../../entities/schedule';
import { dayLabel, shiftDay, weekOf } from '../model/calendar';
import { academic, useAttendance, useData, type Api, type Session } from '../model/learning';

export function useSchedule(api: Api, groupCode: string, day: string) {
  const path = academic + '/schedule?' + new URLSearchParams({ groupCode, ...weekOf(day) });
  return useData(api, groupCode ? path : '', async () => {
    const items = await api.get<ScheduleItem[]>(path);
    return items.sort((a, b) => a.date.localeCompare(b.date) || a.startsAt.localeCompare(b.startsAt));
  });
}

export function useUpcomingExam(api: Api, groupCode: string, day: string, time: string) {
  const path = academic + '/schedule?' + new URLSearchParams({
    groupCode, from: day, to: shiftDay(day, 29), kind: 'exam',
  });
  const exams = useData(api, groupCode ? path : '', signal => api.get<ScheduleItem[]>(path, signal));
  return exams?.filter(item => item.date > day || item.endsAt > time)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startsAt.localeCompare(b.startsAt))[0];
}

export function LessonArt({ subject }: { subject: string }) {
  const name = /баз[аы] данных/i.test(subject) ? 'database'
    : /английск/i.test(subject) ? 'english'
    : /алгоритм/i.test(subject) ? 'algorithms'
    : /физик/i.test(subject) ? 'physics'
    : /математик/i.test(subject) ? 'math'
    : /программирован/i.test(subject) ? 'programming' : undefined;
  return <span className="student-home__artwork">
    {name ? <Artwork name={name} /> : <CalendarDays size={24} aria-hidden />}
  </span>;
}

export function Lessons({ items, currentId, attend, session }: {
  session?: Session;
  items: ScheduleItem[];
  currentId?: number;
  attend?: () => void;
}) {
  if (!items.length) return <p>Занятий нет</p>;
  return (
    <div className="student-home__lesson-list">
      {items.map((item) => (
        <article className="student-home__lesson-row" key={item.id}>
          <span className="student-home__lesson-time">
            <b>{item.startsAt.slice(0, 5)}</b>
            <small>{item.endsAt.slice(0, 5)}</small>
          </span>
          <i className={item.roomChanged ? "is-warning" : undefined} />
          <span className="student-home__lesson-copy">
            <b>{item.subject}</b>
            <small>{[item.lessonType, item.teacher, item.subgroup].filter(Boolean).join(' · ')}</small>
            <span className={item.roomChanged ? "is-warning-text" : undefined}>{item.room}</span>
          </span>
          <LessonArt subject={item.subject} />
          {item.id === currentId && attend && (
            <div className="student-home__attendance-row">
              <span>
                <small className="calendar-current">Идёт сейчас</small>
                {session && <small>{attendanceLabel(session)}</small>}
              </span>
              <button onClick={attend}>{session && !session.mark ? 'Отметиться' : 'Посещаемость'}</button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

function attendanceLabel(session: Session) {
  if (session.mark === 'claimed') return 'На проверке';
  if (session.mark === 'present') return 'Присутствие подтверждено';
  if (session.mark === 'absent') return 'Отсутствие';
  const until = new Date(session.closesAt).toLocaleTimeString('ru-RU', {
    timeZone: 'Europe/Kirov', hour: '2-digit', minute: '2-digit',
  });
  return 'Открыта до ' + until;
}

function minutes(value: string) {
  const [hours, mins] = value.split(':').map(Number);
  return hours * 60 + mins;
}

export function Today({
  items,
  time,
  attend,
  session,
}: {
  session?: Session;
  items?: ScheduleItem[];
  time: string;
  attend: () => void;
}) {
  if (!items) return <p>Загрузка расписания…</p>;
  const lesson = items.find((item) => item.endsAt > time);
  if (!lesson) return <p>{items.length ? 'Занятия закончились' : 'Сегодня занятий нет'}</p>;
  const active = lesson.startsAt <= time;
  const remaining = minutes(active ? lesson.endsAt : lesson.startsAt) - minutes(time);
  return (
    <>
      <article className="student-home__current-lesson">
        <div className="student-home__lesson-state">
          <span>{active ? 'Идёт сейчас' : 'Следующая пара'}</span>
          <b>{remaining} мин до {active ? 'конца' : 'начала'}</b>
        </div>
        <div className="student-home__current-main">
          <div>
            <h2>{lesson.subject}</h2>
            <p>{[lesson.teacher, lesson.lessonType].filter(Boolean).join(' · ')}</p>
          </div>
          <LessonArt subject={lesson.subject} />
          <div className="student-home__time-place">
            <span>
              <small>Время</small>
              <b>
                {lesson.startsAt.slice(0, 5)}–{lesson.endsAt.slice(0, 5)}
              </b>
            </span>
            <span>
              <small>Место</small>
              <b>{lesson.room || 'Не указано'}</b>
            </span>
          </div>
        </div>
        {active && (
          <div className="student-home__attendance-row">
            <span>
              <b>QR-перекличка</b>
              {session && <small>{attendanceLabel(session)}</small>}
            </span>
            <button onClick={attend}>{session && !session.mark ? 'Отметиться' : 'Посещаемость'}</button>
          </div>
        )}
      </article>
    </>
  );
}

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const period = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const heading = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

export function fullDayLabel(date: string) {
  const label = heading.format(new Date(date));
  return label[0].toUpperCase() + label.slice(1);
}

function WeekGrid({ dates, day, items, currentId, openDay, attend }: {
  dates: string[];
  day: string;
  items: ScheduleItem[];
  currentId?: number;
  openDay: (date: string) => void;
  attend: () => void;
}) {
  const starts = [...new Set(items.map(item => item.startsAt))];
  return <div className="student-schedule__week-scroll">
    <div className="student-schedule__week-grid">
      <div className="student-schedule__week-header">
        <span />
        {dates.map((date, index) => (
          <button key={date} className={date === day ? 'is-selected' : ''} onClick={() => openDay(date)}>
            <small>{weekdays[index]}</small><b>{Number(date.slice(-2))}</b>
          </button>
        ))}
      </div>
      {starts.sort().map(start => {
        const row = items.filter(item => item.startsAt === start);
        const sameEnd = row.every(item => item.endsAt === row[0].endsAt);
        return <div className="student-schedule__week-row" key={start}>
          <div className="student-schedule__slot-time">
            {start.slice(0, 5)}{sameEnd && <small>{row[0].endsAt.slice(0, 5)}</small>}
          </div>
          {dates.map(date => (
            <div key={date} className={'student-schedule__week-cell' + (date === day ? ' is-today' : '')}>
              {row.filter(item => item.date === date).map(item => {
                const active = item.id === currentId;
                return <button key={item.id} className={'student-schedule__event' + (active ? ' is-current' : '')}
                  onClick={active ? attend : () => openDay(date)}>
                  <span className="student-schedule__event-kind">{active ? 'Идёт сейчас' : item.lessonType}</span>
                  <span className="student-schedule__event-title">{item.subject}</span>
                  <span className="student-schedule__event-place">{[item.room, item.subgroup].filter(Boolean).join(' · ')}</span>
                  <span className="student-schedule__event-teacher">{item.teacher}</span>
                  {!sameEnd && <small>до {item.endsAt.slice(0, 5)}</small>}
                </button>;
              })}
            </div>
          ))}
        </div>;
      })}
      {!items.length && <p>На этой неделе занятий нет</p>}
    </div>
  </div>;
}

export function Calendar({ api, group, today, time, attend, exams }: {
  exams: () => void;
  api: Api;
  group: string;
  today: string;
  time: string;
  attend: () => void;
}) {
  const [selected, select] = useState('');
  const [week, toggle] = useState(() => window.innerWidth > 820);
  const day = selected || today;
  const items = useSchedule(api, group, day);
  const current = items?.find(item => item.date === today && item.startsAt <= time && time < item.endsAt);
  const showAttendance = week ? window.innerWidth <= 820 : day === today;
  const history = useAttendance(api, current && showAttendance ? group : '', time);
  const session = history?.find(item => item.scheduleId === current?.id && item.state === 'open' && Date.parse(item.closesAt) > Date.now());
  const { from, to } = weekOf(day);
  const dates = Array.from({ length: 7 }, (_, i) => shiftDay(from, i));
  function openDay(date: string) {
    select(date);
    toggle(false);
  }
  return (
    <div className="live-stack live-calendar">
      <section className="student-home__section calendar-controls">
        <div className="live-actions">
          <h2>Расписание</h2>
          <div className="student-schedule__view-switch">
            <button aria-pressed={!week} className={!week ? 'is-selected' : ''} onClick={() => toggle(false)}>День</button>
            <button aria-pressed={week} className={week ? 'is-selected' : ''} onClick={() => toggle(true)}>Неделя</button>
          </div>
        </div>
        <div className="calendar-period">
          <button aria-label="Предыдущая неделя" onClick={() => select(shiftDay(day, -7))}><ChevronLeft size={16} /></button>
          <button aria-label="Следующая неделя" onClick={() => select(shiftDay(day, 7))}><ChevronRight size={16} /></button>
          <b>{period.formatRange(new Date(from), new Date(to))}</b>
          <label className="calendar-picker">
            <img src="/design-system/figma-mobile/calendar.svg" alt="" />
            <input type="date" aria-label="Выбрать дату" value={day} onChange={event => {
              if (event.target.value) openDay(event.target.value);
            }} />
          </label>
          <button onClick={() => select('')}>Сегодня</button>
        </div>
        <div className={'calendar-days' + (week ? ' is-week' : '')}>
          {dates.map((date, index) => (
            <button key={date} aria-pressed={day === date} aria-label={dayLabel(date)} onClick={() => openDay(date)}>
              {weekdays[index]}
              <b>{Number(date.slice(-2))}</b>
              {items?.some(item => item.date === date) && <i />}
            </button>
          ))}
        </div>
      </section>
      {!items ? <p>Загрузка расписания…</p> : <>
        {week && <WeekGrid dates={dates} day={day} items={items} currentId={current?.id} openDay={openDay} attend={attend} />}
        <div className={week ? 'live-stack calendar-week-list' : 'live-stack'}>
          {(week ? dates : [day]).map(date => {
            const lessons = items.filter(item => item.date === date);
            const count = lessons.length;
            const form = new Intl.PluralRules('ru').select(count);
            return <section className="student-home__section" key={date}>
              <div className="live-actions">
                <h2>{fullDayLabel(date)}</h2>
                <small>{count} {form === 'one' ? 'пара' : form === 'few' ? 'пары' : 'пар'}</small>
              </div>
              <Lessons session={session} items={lessons} currentId={current?.id} attend={attend} />
            </section>;
          })}
        </div>
      </>}
      <button className="calendar-exams" onClick={exams}>Экзамены →</button>
    </div>
  );
}
