import { Artwork } from '../../../shared/ui';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import type { ScheduleItem } from '../../../entities/schedule';
import { dayLabel, shiftDay, weekOf } from '../model/calendar';
import { academic, useData, type Api, type Session } from '../model/learning';

export function useSchedule(api: Api, groupCode: string, day: string) {
  const path = academic + '/schedule?' + new URLSearchParams({ groupCode, ...weekOf(day) });
  return useData(api, groupCode ? path : '', async () => {
    const items = await api.get<ScheduleItem[]>(path);
    return items.sort((a, b) => a.date.localeCompare(b.date) || a.startsAt.localeCompare(b.startsAt));
  });
}

function LessonArt({ subject }: { subject: string }) {
  const name = /баз[аы] данных/i.test(subject) ? 'database'
    : /английск/i.test(subject) ? 'english'
    : /алгоритм/i.test(subject) ? 'algorithms'
    : /математик/i.test(subject) ? 'math'
    : /программирован/i.test(subject) ? 'programming' : undefined;
  return <span className="student-home__artwork">
    {name ? <Artwork name={name} /> : <CalendarDays size={24} aria-hidden />}
  </span>;
}

export function Lessons({ items, currentId, attend }: {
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
          <i />
          <span className="student-home__lesson-copy">
            <b>{item.subject}</b>
            <small>{[item.lessonType, item.teacher, item.subgroup].filter(Boolean).join(' · ')}</small>
            <span>{item.room}</span>
          </span>
          <LessonArt subject={item.subject} />
          {item.id === currentId && attend && (
            <div className="student-home__attendance-row">
              <small>Идёт сейчас</small>
              <button onClick={attend}>Посещаемость</button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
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
              {session && <small>{session.mark ? 'Отметка получена' : 'Открыта до ' +
                new Date(session.closesAt).toLocaleTimeString('ru-RU', { timeZone: 'Europe/Kirov', hour: '2-digit', minute: '2-digit' })}</small>}
            </span>
            <button onClick={attend}>{session && !session.mark ? 'Отметиться' : 'Посещаемость'}</button>
          </div>
        )}
      </article>
    </>
  );
}

export function Calendar({ api, group, today, time, attend }: {
  api: Api;
  group: string;
  today: string;
  time: string;
  attend: () => void;
}) {
  const [selected, select] = useState('');
  const [week, toggle] = useState(false);
  const day = selected || today;
  const [exams, showExams] = useState(false);
  const items = useSchedule(api, exams ? '' : group, day);
  const current = items?.find(item => item.date === today && item.startsAt <= time && time < item.endsAt);
  const to = shiftDay(day, 29);
  const path = academic + '/schedule?' + new URLSearchParams({ groupCode: group, from: day, to, kind: 'exam' });
  const list = useData(api, exams ? path : '', (signal) => api.get<ScheduleItem[]>(path, signal));
  const step = exams ? 30 : 7;
  const dates = Array.from({ length: 7 }, (_, i) => shiftDay(weekOf(day).from, i));
  const days = week ? dates : [day];
  const period = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return (
    <div className="live-stack live-calendar">
      <section className="student-home__section live-stack">
        <div className="live-actions">
          <h2>Расписание</h2>
          <div className="student-schedule__view-switch">
            {['День', 'Неделя', 'Экзамены'].map((label, index) => {
              const selected = index === (exams ? 2 : week ? 1 : 0);
              return <button key={label} aria-pressed={selected} className={selected ? 'is-selected' : ''}
                onClick={() => { showExams(index === 2); toggle(index === 1); }}>{label}</button>;
            })}
          </div>
        </div>
        <div className="calendar-period">
          <button aria-label="Назад" onClick={() => select(shiftDay(day, -step))}><ChevronLeft size={16} /></button>
          <button aria-label="Вперёд" onClick={() => select(shiftDay(day, step))}><ChevronRight size={16} /></button>
          <b>{period.formatRange(new Date(exams ? day : dates[0]), new Date(exams ? to : dates[6]))}</b>
          <button onClick={() => select('')}>Сегодня</button>
        </div>
        {!exams && <div className="calendar-days">
          {dates.map((date, index) => (
            <button key={date} aria-pressed={day === date} aria-label={dayLabel(date)}
              onClick={() => { select(date); toggle(false); }}>
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][index]}
              <b>{Number(date.slice(-2))}</b>
              {items?.some((item) => item.date === date) && <i />}
            </button>
          ))}
        </div>}
      </section>
      {exams ? (
        <>
          <h2>Экзамены · {dayLabel(day)} — {dayLabel(to)}</h2>
          {!list && !api.error && <p>Загрузка экзаменов…</p>}
          {list?.length === 0 && <p>На этот период экзамены не опубликованы</p>}
          {list?.map((exam) => (
            <section className="student-home__section" key={exam.id}>
              <h3>{dayLabel(exam.date)}</h3>
              <Lessons items={[exam]} />
            </section>
          ))}
        </>
      ) : !items ? (
        <p>Загрузка расписания…</p>
      ) : (
        days.map((date) => (
          <section className="student-home__section" key={date}>
            <h2>{dayLabel(date)}</h2>
            <Lessons items={items.filter((item) => item.date === date)} currentId={current?.id} attend={attend} />
          </section>
        ))
      )}
    </div>
  );
}
