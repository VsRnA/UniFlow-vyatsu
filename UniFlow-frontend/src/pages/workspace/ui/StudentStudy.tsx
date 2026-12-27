import { useState } from 'react';
import { type Api, type Assignment, type Course } from '../model/learning';
import { CourseSearch } from './Learning';
import { TaskRows } from './StudentTasks';
import { LessonArt } from './LessonArt';
import { CourseResources, recent } from './CourseResources';

type StudyProps = {
  tab: string;
  setTab: (tab: string) => void;
  api: Api;
  group: string;
  courses: Course[];
  course?: Course;
  tasks?: Assignment[];
  select: (id?: number) => void;
  open: (task: Assignment) => void;
};

function termName(code?: string | null) {
  if (!code) return 'Семестр не указан';
  const match = /^(\d{4})-(\d+)$/.exec(code);
  if (!match) return code;
  return match[2] + ' семестр · ' + match[1] + '/' + String(Number(match[1]) + 1).slice(-2);
}

function submitted(item: Assignment) {
  return item.myScore !== undefined || !!item.myOutcome || ['submitted', 'accepted'].includes(item.mySubmissionState ?? '');
}

export function StudentStudy({ tab, setTab, api, group, courses, course, tasks, select, open }: StudyProps) {
  const [semester, setSemester] = useState(() => {
    const term = courses[0]?.termCode;
    return term && courses.every(item => item.termCode === term) ? term : '';
  });
  const semesters = [...new Set(courses.map(c => c.termCode).filter(Boolean))].sort().reverse();
  const visible = courses.filter(c => !semester || semester === c.termCode);
  const rows = tasks?.filter(t => t.courseId === course?.id);

  function choose(id?: number) {
    setTab('Материалы');
    select(id);
    window.scrollTo(0, 0);
  }

  function card(item: Course) {
    const pending = tasks?.filter(t => t.courseId === item.id && !submitted(t) && Date.parse(t.myRevisionDueAt ?? t.dueAt) > Date.now());
    const count = pending?.length ?? 0;
    const form = new Intl.PluralRules('ru').select(count);
    const fresh = recent(item.latestMaterialAt);
    return <button key={item.id} className="study-course" onClick={() => choose(item.id)}>
      <LessonArt subject={item.name} />
      <span><b>{item.name}</b><small>{item.teacherName || termName(item.termCode)}</small></span>
      <img src="/design-system/study/right.svg" alt="" />
      {!course && (count > 0 || fresh) && <span className="study-tags">
        {count > 0 && <small className="study-tag pending">{count} {form === 'one' ? 'задание' : form === 'few' ? 'задания' : 'заданий'} к сдаче</small>}
        {fresh && <small className="study-tag">Новые материалы</small>}
      </span>}
    </button>;
  }

  const numberForm = new Intl.PluralRules("ru").select(visible.length);
  if (!course) return <div className="live-stack study">
    <section className="student-home__section study-summary study-list-title">
      <div><h2><span>Мои курсы</span><span>Учёба</span></h2><small>{visible.length} {numberForm === 'one' ? 'дисциплина' : numberForm === 'few' ? 'дисциплины' : 'дисциплин'}</small></div>
      <select disabled={!semesters.length} aria-label="Семестр" value={semester} onChange={event => setSemester(event.target.value)}>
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

  return <div className="live-stack study study-nested">
    <header className="study-back"><button aria-label="Все курсы" onClick={() => choose()}><img src="/design-system/study/back.svg" alt="" /></button>Курс</header>
    <section className="student-home__section study-summary">
      <div><h2>{course.name}</h2>{course.teacherName && <small>{course.teacherName}</small>}<small>{group} · {termName(course.termCode).split(' · ')[0]}</small></div>
      <LessonArt subject={course.name} />
      <div className="student-schedule__view-switch">
        {['Материалы', 'Задания', 'Объявления'].map(label => (
          <button key={label} aria-pressed={tab === label} className={tab === label ? 'is-selected' : ''} onClick={() => setTab(label)}>{label}</button>
        ))}
      </div>
    </section>
    <div className="study-columns">
      <div className="live-stack">
        {tab !== 'Задания' && <CourseResources key={course.id + tab} course={course} api={api} notices={tab === 'Объявления'} />}
        {tab === 'Задания' && <>
          {!rows?.length && <section className="student-home__section"><TaskRows items={rows} open={open} /></section>}
          {['К сдаче', 'Отправленные'].map((label, index) => {
            const list = rows?.filter(item => submitted(item) === Boolean(index));
            if (index) list?.reverse();
            if (!list?.length) return null;
            return <section key={label} className="student-home__section">
              <div className="live-actions"><h2>{label}</h2><small>{list.length}</small></div>
              <TaskRows courseView items={list} open={open} />
            </section>;
          })}
        </>}
      </div>
      {visible.some(item => item.id !== course.id) && <aside className="student-home__section">
        <h2>Другие курсы</h2>{visible.filter(item => item.id !== course.id).map(card)}
      </aside>}
    </div>
  </div>;
}
