import { useState } from 'react';
import { Artwork } from '../../../shared/ui';
import type { ScheduleItem } from '../../../entities/schedule';
import { dayLabel, shiftDay, weekOf } from '../model/calendar';
import { academic, dateTime, useData, type Api, type Session } from '../model/learning';

export function useSchedule(api: Api, groupCode: string, day: string) {
  const path = academic + '/schedule?' + new URLSearchParams({ groupCode, ...weekOf(day) });
  return useData(api, groupCode ? path : '', async () => {
    const items = await api.get<ScheduleItem[]>(path);
    return items.sort((a, b) => a.date.localeCompare(b.date) || a.startsAt.localeCompare(b.startsAt));
  });
}

export function Lessons({ items }: { items: ScheduleItem[] }) {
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
            <small>{[item.teacher, item.subgroup].filter(Boolean).join(' · ')}</small>
            <small>{item.room}</small>
          </span>
        </article>
      ))}
    </div>
  );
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
  const [lesson, ...later] = items.filter((item) => item.endsAt > time);
  if (!lesson) return <p>{items.length ? 'Занятия закончились' : 'Сегодня занятий нет'}</p>;
  const active = lesson.startsAt <= time;
  return (
    <>
      <article className="student-home__current-lesson">
        <div className="student-home__lesson-state">
          <span>{active ? 'Идёт сейчас' : 'Следующая пара'}</span>
        </div>
        <div className="student-home__current-main">
          <div>
            <h2>{lesson.subject}</h2>
            <p>{lesson.teacher}</p>
          </div>
          <span className="student-home__artwork">
            <Artwork
              name={
                lesson.subject.includes('Алгоритм')
                  ? 'algorithms'
                  : lesson.subject.includes('Англий')
                    ? 'english'
                    : 'database'
              }
            />
          </span>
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
          <button className="student-home__lesson-link" onClick={attend}>
            {session && !session.mark ? 'Отметиться до ' + dateTime(session.closesAt) : 'Посещаемость'}
          </button>
        )}
      </article>
      {!!later.length && (
        <>
          <h2>Далее сегодня</h2>
          <Lessons items={later} />
        </>
      )}
    </>
  );
}

export function Calendar({ api, group, today }: { api: Api; group: string; today: string }) {
  const [selected, select] = useState('');
  const [week, toggle] = useState(false);
  const day = selected || today;
  const items = useSchedule(api, group, day);
  const days = week ? Array.from({ length: 7 }, (_, i) => shiftDay(weekOf(day).from, i)) : [day];
  return (
    <section className="surface">
      <div className="tab-bar">
        <button onClick={() => select(shiftDay(day, week ? -7 : -1))}>Назад</button>
        <button onClick={() => select('')}>Сегодня</button>
        <button onClick={() => select(shiftDay(day, week ? 7 : 1))}>Вперёд</button>
        <button onClick={() => toggle(!week)}>{week ? 'На день' : 'На неделю'}</button>
      </div>
      {!items ? (
        <p>Загрузка расписания…</p>
      ) : (
        days.map((date) => (
          <section key={date}>
            <h2>{dayLabel(date)}</h2>
            <Lessons items={items.filter((item) => item.date === date)} />
          </section>
        ))
      )}
    </section>
  );
}
