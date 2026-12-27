import { useState } from 'react';
import { type Api, type Assignment, type Member } from '../model/learning';
import type { Work } from '../model/reviews';
import type { ScheduleItem } from '../../../entities/schedule';
import type { TeacherScreenId } from './TeacherScreens';
import { universityTime } from '../model/calendar';
import { fullDayLabel } from './LiveSchedule';
import { LessonArt } from './LessonArt';
import { StudentNews } from './StudentNews';

type Props = {
  api: Api;
  userId: number;
  firstName: string;
  group: string;
  today: string;
  time: string;
  schedule?: ScheduleItem[];
  members?: Member[];
  queue?: Work[];
  tasks?: Assignment[];
  news: boolean;
  showNews: (open: boolean) => void;
  showDay: (date: string) => void;
  navigate: (id: TeacherScreenId) => void;
  openQR: (lesson: ScheduleItem) => void;
  review: (task?: Assignment) => void;
  create: (type: 'task' | 'test' | 'material') => void;
  open: (task: Assignment) => void;
};

const plural = new Intl.PluralRules('ru');
function quantity(count: number, one: string, few: string, many: string) {
  const form = plural.select(count);
  return count + ' ' + (form === 'one' ? one : form === 'few' ? few : many);
}

function minutes(time: string) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

function shortDate(day: string) {
  return new Date(day).toLocaleDateString('ru-RU', { timeZone: 'Europe/Kirov', day: 'numeric', month: 'short' });
}

function TaskArt({ task }: { task: Assignment }) {
  return <span className="th-art">{task.assignmentType === 'lab' ? <>
    <img alt="" src="/design-system/grades/DetailChemistryFlask.svg" />
    <img alt="" src="/design-system/grades/DetailLaboratoryTerminal.svg" />
  </> : <img alt="" src={task.assignmentType === 'test' ? '/design-system/teacher/test.svg' :
    '/design-system/grades/DetailPracticalChecklist.svg'} />}</span>;
}

export function TeacherHome({ api, userId, firstName, group, today, time, schedule, members, queue,
  tasks, news, showNews, navigate, showDay, openQR, review, create, open }: Props) {
  const [selected, select] = useState<number>();
  const announcements = <StudentNews title="Объявления и события" api={api} userId={userId} expanded={news}
    selectedId={news ? selected : undefined} select={select} open={() => showNews(true)}
    back={() => { select(undefined); showNews(false); }} />;
  if (news) return announcements;

  const lessons = schedule?.filter(item => item.date === today && item.endsAt > time) ?? [];
  const lesson = lessons.find(item => item.groupCode === group && item.startsAt <= time) ?? lessons[0];
  const active = lesson && lesson.startsAt <= time;
  const upcoming = lessons.filter(item => item !== lesson && item.startsAt > time);
  const changed = lessons.find(item => item.roomChanged);
  const exams = schedule?.filter(item => /консультац|экзамен|зач[её]т|exam|consultation/i.test(item.lessonType ?? '') &&
    (item.date > today || item.endsAt > time)).slice(0, 2);
  const students = members?.filter(member => member.role !== 'teacher').length;
  const pending = new Map<number, { task: Assignment; count: number }>();
  for (const { task } of queue ?? []) {
    const row = pending.get(task.id);
    if (row) row.count++;
    else pending.set(task.id, { task, count: 1 });
  }
  const deadlines = tasks?.filter(task => task.state === 'published' && Date.parse(task.dueAt) > Date.now()).slice(0, 3);
  const loading = !api.error && <p role="status">Загрузка…</p>;
  const courses = <button onClick={() => navigate('courses')}>Курсы</button>;
  const calendar = <button onClick={() => navigate('schedule')}>Расписание</button>;

  return <div className="th-grid">
    <div className="th-column">
      <section className="th-hero">
        <header><h1>Здравствуйте, {firstName}!</h1><small>{fullDayLabel(today)}</small></header>
        {!schedule ? loading : !lesson ? <article className="th-empty">
          <p>На сегодня занятий больше нет</p>{calendar}
        </article> : <article>
          <header><small>{active ? 'Идёт сейчас' : 'Следующая пара'}</small>
            <span>{minutes(active ? lesson.endsAt : lesson.startsAt) - minutes(time)} мин до {active ? 'конца' : 'начала'}</span>
          </header>
          <div className="th-current">
            <div><h2>{lesson.subject}</h2><p>{[lesson.groupCode, lesson.lessonType].filter(Boolean).join(' · ')}</p></div>
            {/баз[аы] данных/i.test(lesson.subject)
              ? <img className="th-database" src="/design-system/grades/DetailDatabase.svg" alt="" />
              : <LessonArt subject={lesson.subject} />}
            <div className="th-place">
              <span><small>Время</small>{lesson.startsAt.slice(0, 5)}–{lesson.endsAt.slice(0, 5)}</span>
              <span><small>Место</small>{lesson.room || 'Не указано'}</span>
            </div>
          </div>
          {active && <footer><span>Посещаемость
            {lesson.groupCode === group && students !== undefined && <small>{quantity(students, 'студент', 'студента', 'студентов')} в группе</small>}
          </span><button disabled={api.busy} onClick={() => openQR(lesson)}>
            {lesson.groupCode === group ? 'Открыть QR' : 'Сменить группу'}
          </button></footer>}
        </article>}
      </section>
      <section className="th-actions">
        <header><h2><span>Быстрые действия</span><span>Назначить или добавить</span></h2>{courses}</header>
        <div>{(['task', 'test', 'material'] as const).map((kind, i) => <button key={kind} onClick={() => create(kind)}>
          <span>{['Назначить задание', 'Назначить тест', 'Добавить материал'][i]}</span>
          <span>{['Задание', 'Тест', 'Материал'][i]}</span>
        </button>)}</div>
      </section>
      {lesson && <section className="th-next">
        <header><h2>Далее сегодня</h2>{calendar}</header>
        {!upcoming.length ? <p>Больше занятий сегодня нет</p> : upcoming.slice(0, 2).map(item =>
          <button key={item.id} className="th-row" onClick={() => showDay(item.date)}>
            <span>{item.startsAt.slice(0, 5)}<small>{item.endsAt.slice(0, 5)}</small></span>
            <span data-changed={item.roomChanged}><b>{item.subject}</b>
              <small>{[item.groupCode, item.lessonType].filter(Boolean).join(' · ')}</small>{item.room}</span>
            {/баз[аы] данных/i.test(item.subject) ? <img src="/design-system/teacher/database.svg" alt="" /> : <LessonArt subject={item.subject} />}
          </button>)}
      </section>}
      <section className="th-news">
        <header><h2>Объявления и события</h2><button onClick={() => { select(undefined); showNews(true); }}>Все</button></header>
        {announcements}
      </section>
    </div>
    <div className="th-column">
      {changed && <button className="th-alert" onClick={() => showDay(changed.date)}>
        <img src="/design-system/news/alert.svg" alt="" />
        <span>Аудитория изменена<small>{changed.groupCode} · {changed.startsAt.slice(0, 5)} · {changed.room}</small></span>
      </button>}
      <section className="th-review">
        <header><h2>На проверке · {queue?.length ?? '…'}</h2><button onClick={() => review()}>Все работы</button></header>
        {!queue ? loading : !queue.length ? <p>Все работы проверены</p> : [...pending.values()].slice(0, 3).map(({ task, count }) =>
          <button key={task.id} className="th-row" onClick={() => review(task)}><TaskArt task={task} />
            <span>{task.title}<small>{task.courseName}</small></span>
            <span>{quantity(count, 'работа', 'работы', 'работ')}<small>{group}</small></span>
          </button>)}
      </section>
      <section className="th-deadlines">
        <header><h2>Ближайшие сроки</h2>{courses}</header>
        {!deadlines ? loading : !deadlines.length ? <p>Нет ближайших сроков</p> : deadlines.map(task => {
          const due = universityTime(new Date(task.dueAt));
          return <button key={task.id} className="th-row" onClick={() => open(task)}><TaskArt task={task} />
            <span>{task.title}<small>{task.courseName} · {group}</small></span>
            <span>{due.day === today ? 'Сегодня' : shortDate(due.day)}<small>{due.time.slice(0, 5)}</small></span>
          </button>;
        })}
      </section>
      <section className="th-exams">
        <header><h2>Сессия</h2>{calendar}</header>
        {!exams ? loading : !exams.length ? <p>Ближайших экзаменов нет</p> : <div>{exams.map(item =>
          <button key={item.id} onClick={() => showDay(item.date)}>
            <small>{item.lessonType}<img alt="" src="/design-system/teacher/exam.svg" /></small>
            <strong>{shortDate(item.date)}</strong><b>{item.subject}</b>
            <small>{[item.startsAt.slice(0, 5), item.room].filter(Boolean).join(' · ')}</small>
          </button>)}</div>}
      </section>
    </div>
  </div>;
}
