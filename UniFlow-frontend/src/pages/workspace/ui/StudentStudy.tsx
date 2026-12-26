import { useState } from 'react';
import { coursesPath, useData, type Api, type Assignment, type Course, type Material } from '../model/learning';
import { CourseSearch, MaterialCard, Notices } from './Learning';
import { TaskRows } from './StudentTasks';
import { LessonArt } from './LiveSchedule';
import './student-study.css';

type StudyProps = {
  api: Api;
  group: string;
  courses: Course[];
  course?: Course;
  tasks?: Assignment[];
  select: (id?: number) => void;
  open: (task: Assignment) => void;
};

function termName(code: string | null) {
  if (!code) return 'Семестр не указан';
  const match = /^(\d{4})-([12])$/.exec(code);
  if (!match) return code;
  return match[2] + ' семестр · ' + match[1] + '/' + String(Number(match[1]) + 1).slice(-2);
}

function submitted(item: Assignment) {
  return item.myScore !== undefined || !!item.myOutcome || ['submitted', 'accepted'].includes(item.mySubmissionState ?? '');
}

export function StudentStudy({ api, group, courses, course, tasks, select, open }: StudyProps) {
  const [semester, setSemester] = useState('');
  const [tab, setTab] = useState('Материалы');
  const path = course && tab === 'Материалы' ? coursesPath + '/' + course.id + '/materials' : '';
  const materials = useData(api, path, signal => api.get<Material[]>(path, signal));
  const semesters = [...new Set(courses.map(c => c.termCode).filter(Boolean))].sort().reverse();
  const visible = courses.filter(c => !semester || semester === c.termCode);
  const rows = tasks?.filter(t => t.courseId === course?.id);

  function choose(id?: number) {
    setTab('Материалы');
    select(id);
    window.scrollTo(0, 0);
  }

  function card(item: Course) {
    const pending = tasks?.filter(t => t.courseId === item.id && !submitted(t) && Date.parse(t.dueAt) > Date.now());
    return <button key={item.id} className="study-course" onClick={() => choose(item.id)}>
      <LessonArt subject={item.name} />
      <span><b>{item.name}</b><small>{termName(item.termCode)}</small></span>
      <img src="/design-system/study/right.svg" alt="" />
      {!course && !!pending?.length && <small>К сдаче: {pending.length}</small>}
    </button>;
  }

  if (!course) return <div className="live-stack study">
    <section className="student-home__section study-summary">
      <div><h2>Мои курсы</h2><small>Дисциплин: {visible.length}</small></div>
      <select aria-label="Семестр" value={semester} onChange={event => setSemester(event.target.value)}>
        <option value="">Все семестры</option>
        {semesters.map(code => <option key={code} value={code!}>{termName(code)}</option>)}
      </select>
    </section>
    <div className="study-cards">{visible.map(card)}</div>
    {!courses.length ? <section className="student-home__section">Курсов нет</section> :
      <details className="student-home__section">
        <summary>Поиск в курсах и материалах</summary>
        <CourseSearch api={api} courses={visible} tasks={tasks} selectCourse={choose} open={open} />
      </details>}
  </div>;

  return <div className="live-stack study">
    <header className="study-back"><button aria-label="Все курсы" onClick={() => choose()}><img src="/design-system/study/back.svg" alt="" /></button>Курс</header>
    <section className="student-home__section study-summary">
      <div><h2>{course.name}</h2><small>{group} · {termName(course.termCode)}</small></div>
      <LessonArt subject={course.name} />
      <div className="student-schedule__view-switch">
        {['Материалы', 'Задания', 'Объявления'].map(label => (
          <button key={label} aria-pressed={tab === label} className={tab === label ? 'is-selected' : ''} onClick={() => setTab(label)}>{label}</button>
        ))}
      </div>
    </section>
    <div className="study-columns">
      <div className="live-stack">
        {tab === 'Материалы' && <section className="student-home__section">
          <div className="live-actions"><h2>Материалы курса</h2><small>{materials?.length}</small></div>
          {!materials && !api.error && <p>Загрузка материалов…</p>}
          {materials?.length === 0 && <p>Материалов пока нет</p>}
          {materials?.map(item => <MaterialCard key={item.id} m={item} />)}
        </section>}
        {tab === 'Задания' && <>
          {!rows?.length && <section className="student-home__section"><TaskRows items={rows} open={open} /></section>}
          {['К сдаче', 'Отправленные'].map((label, index) => {
            const list = rows?.filter(item => submitted(item) === Boolean(index));
            if (!list?.length) return null;
            return <section key={label} className="student-home__section">
              <div className="live-actions"><h2>{label}</h2><small>{list.length}</small></div>
              <TaskRows items={list} open={open} />
            </section>;
          })}
        </>}
        {tab === 'Объявления' && <section className="student-home__section">
          <h2>Объявления</h2><Notices api={api} courses={[course]} />
        </section>}
      </div>
      {visible.some(item => item.id !== course.id) && <aside className="student-home__section">
        <h2>Другие курсы</h2>{visible.filter(item => item.id !== course.id).map(card)}
      </aside>}
    </div>
  </div>;
}
