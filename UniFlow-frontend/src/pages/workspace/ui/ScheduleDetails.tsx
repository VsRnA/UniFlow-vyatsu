import { RowArrow } from '../../../shared/ui/RowArrow';
import type { Course, ScheduleItem } from '../../../shared/api/academic.generated';
import { LessonArt } from './LessonArt';
import { StudentDialog } from './StudentDialog';

export function RoomChange({ item, close, teacher }: { teacher?: boolean; item: ScheduleItem; close: () => void }) {
  const date = new Date(item.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return <StudentDialog name="room-change" label="Изменение занятия" close={close}>
    <header><h2>Изменение занятия</h2><button onClick={close}>Закрыть</button></header>
    <span className="room-tag">Аудитория изменена</span>
    <h3>{item.subject}{teacher && ' · ' + item.groupCode}</h3>
    <p>{date} · {item.startsAt.slice(0,5)}–{item.endsAt.slice(0,5)}</p>
    <div><small>Было</small>{item.originalRoom || 'Не указана'}
      <hr /><small>Стало</small><b>{item.room || 'Не указана'}</b></div>
    <button className="dialog-primary" onClick={close}>Понятно</button>
  </StudentDialog>;
}

export function DayCourses({ items, courses, open, change, today }: {
  items: ScheduleItem[];
  courses?: Course[];
  open: (id: number) => void;
  change: (item: ScheduleItem) => void;
  today: boolean;
}) {
  const changes = items.filter(item => item.roomChanged);
  const links = [...new Set(items.map(item => courses?.find(course =>
    course.name === item.subject && (!item.teacherUserId || item.teacherUserId === course.teacherUserId))))].filter(Boolean);
  if (!changes.length && !links.length) return null;
  return <aside className="day-courses live-stack">
    {changes.map(item => <button className="student-home__schedule-alert" key={item.id} onClick={() => change(item)}>
      <img alt="" src="/design-system/schedule/alert.svg" />
      <span><b>Аудитория изменена</b><small>{item.subject} · {item.startsAt.slice(0,5)} · {item.room}</small></span>
    </button>)}
    {!!links.length && <section className="student-home__section study">
      <h2>{today ? 'Курсы на сегодня' : 'Курсы на этот день'}</h2>
      {links.map(course => course && <button className="study-course" key={course.id} onClick={() => open(course.id)}>
        <LessonArt subject={course.name} />
        <span><b>{course.name}</b><small>Материалы и задания</small></span>
        <RowArrow />
      </button>)}
    </section>}
  </aside>;
}
