import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, RefreshCw } from 'lucide-react';
import {
  getScheduleRange, listCourseAssignmentsForMember, listCoursesForGroup, portalListQuizzes, portalListResults,
  type Assignment, type ScheduleItem, type FinalResult,
} from '../../../shared/api/academic.generated';
import { Artwork } from '../../../shared/ui';
import { academicTerm, examRange } from '../model/terms';
import { universityTime } from '../model/calendar';
import { calendarTerm, resultLabel, semesterName, subjectsForTerm, type Work } from '../model/grades';
import { GradeFilters, defaultFilters } from './GradeFilters';
import type { Api } from '../model/learning';
import { CourseResources } from './CourseResources';
import { LessonArt } from './LessonArt';
import './student-records.css';
import './student-grades.css';

type Props = {
  sessionToken: string;
  groupId: number;
  groupCode: string;
  initialResult?: FinalResult;
  initialTab: 'grades' | 'exams';
  mobile: boolean;
  semester?: number | null;
  onBack: () => void;
  api: Api;
  onAssignment: (assignment: Assignment) => void;
  onQuiz: (id: number) => void;
};

async function loadBook(groupId: number, groupCode: string, token: string, signal: AbortSignal) {
  const [results, quizzes, courses] = await Promise.all([
    portalListResults({ groupId }, token, signal),
    portalListQuizzes({ groupId }, token, signal),
    listCoursesForGroup({ groupCode }, token, signal),
  ]);
  const assignments = await Promise.all(courses.map(course => listCourseAssignmentsForMember({ courseId: course.id }, token, signal)));
  return { results, quizzes, courses, assignments: assignments.flat() };
}

const format = (date: string, month: 'long' | 'short', weekday?: 'long') =>
  new Date(date.length === 10 ? date + 'T12:00:00+03:00' : date).toLocaleDateString('ru-RU', {
    timeZone: 'Europe/Kirov', day: 'numeric', month, weekday,
  });
const shortDate = (date: string) => format(date, 'short');
const dayLabel = (date: string) => format(date, 'long', 'long');
const checked = (work: Work) => work.score !== undefined || !!work.outcome;

function WorkArt({ type }: { type: string }) {
  return <span className="student-home__artwork">
    <Artwork name={type === 'Лабораторная' ? 'laboratory' : type === 'Эссе' ? 'essay' : 'practice'} />
  </span>;
}

export default function StudentRecords({ sessionToken, groupId, groupCode, initialTab, initialResult, onBack, api, mobile, semester, onAssignment, onQuiz }: Props) {
  const [tab, setTab] = useState(initialTab);
  const [book, setBook] = useState<Awaited<ReturnType<typeof loadBook>>>();
  const [exams, setExams] = useState<ScheduleItem[]>([]);
  const { day, time } = universityTime(new Date());
  const currentTerm = academicTerm(day);
  const [term, setTerm] = useState(initialResult?.term ?? currentTerm);
  const [detail, setDetail] = useState(initialResult?.subject ?? '');
  const [detailExam, setDetailExam] = useState<ScheduleItem>();
  const [filters, apply] = useState(defaultFilters);
  const [error, failed] = useState(false);
  const [examStatus, setExamStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [revision, retry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    failed(false);
    setBook(undefined);
    loadBook(groupId, groupCode, sessionToken, signal).then(data => {
      if (!signal.aborted) setBook(data);
    }).catch(() => { if (!signal.aborted) failed(true); });
    return () => controller.abort();
  }, [groupId, groupCode, sessionToken, revision]);

  const examTerm = /^\d{4}-[12]$/.test(term) ? term : currentTerm;
  useEffect(() => {
    if (tab !== 'exams' && !detail) return;
    const controller = new AbortController();
    const { signal } = controller;
    setExamStatus('loading');
    setExams([]);
    getScheduleRange({ groupCode, kind: 'exam', ...examRange(examTerm) }, sessionToken, signal)
      .then(rows => {
        if (signal.aborted) return;
        setExams(rows);
        setExamStatus('ready');
      }).catch(() => { if (!signal.aborted) setExamStatus('error'); });
    return () => controller.abort();
  }, [tab, detail, groupCode, examTerm, sessionToken, revision]);

  const { courses, assignments, results, quizzes } = book ?? { courses: [], assignments: [], results: [], quizzes: [] };
  const periods = new Set([currentTerm]);
  for (const course of courses) if (course.termCode) periods.add(calendarTerm(course.termCode));
  for (const result of results) periods.add(result.term);
  for (const quiz of quizzes) for (const attempt of quiz.attempts) {
    if (attempt.gradedAt && !quiz.training) periods.add(academicTerm(universityTime(new Date(attempt.gradedAt)).day));
  }
  const dated = new Set(courses.filter(c => c.termCode).map(c => c.id));
  for (const work of assignments) {
    if (!dated.has(work.courseId)) periods.add(academicTerm(universityTime(new Date(work.dueAt)).day));
  }
  const year = Number(currentTerm.slice(0, 4));
  periods.add((year - 1) + '-2');
  periods.add((currentTerm.endsWith('-1') ? year - 1 : year) + '-1');
  const terms = [...periods].sort().reverse().map(value => ({ value, label: semesterName(value, courses, currentTerm, semester) }));
  const upcoming = (item: ScheduleItem) => item.date > day || (item.date === day && item.endsAt > time);
  const futureExams = exams.filter(upcoming).sort((a, b) => (a.date + a.startsAt).localeCompare(b.date + b.startsAt));
  const nextExam = futureExams[0];
  const completedExams = exams.filter(item => !upcoming(item)).sort((a, b) => (b.date + b.startsAt).localeCompare(a.date + a.startsAt));
  const status = examStatus;
  const resultFor = (exam: ScheduleItem) =>
    results.find(row => row.term === examTerm && row.subject === exam.subject);
  const preparationCourses = courses.filter(course => course.name === detailExam?.subject &&
    (!course.termCode || calendarTerm(course.termCode) === examTerm));
  const training = quizzes.filter(quiz => quiz.training && quiz.subject === detailExam?.subject);
  const examTitle = detailExam && !upcoming(detailExam) ? 'Результат' : 'Экзамен';
  const loading = <div className="student-records__loading" role="status" aria-label="Загрузка"><span /><span /><span /></div>;
  const failure = <section className="student-records__empty gb-failure" role="alert">
    <h2>Не удалось загрузить данные</h2><button onClick={() => retry(v => v + 1)}>Повторить</button>
  </section>;

  if (tab === 'exams') return <div className="student-records">
    <header className="student-records__header">
      <button className="student-records__back" onClick={() => detailExam ? setDetailExam(undefined) : onBack()} aria-label="Назад"><ArrowLeft size={18} /></button>
      <div><h1>{detailExam ? examTitle : 'Оценки и экзамены'}</h1></div>
      <button className="student-records__refresh" onClick={() => retry(v => v + 1)} disabled={status === 'loading'} aria-label="Обновить"><RefreshCw size={18} /></button>
    </header>
    {!detailExam && <div className="student-records__controls">
      <div className="student-records__tabs">
        <button onClick={() => setTab('grades')}>Оценки</button><button disabled className="is-active">Экзамены</button>
      </div>
      <label className="student-records__select-label"><span className="sr-only">Семестр</span>
        <select value={examTerm} onChange={event => { setTerm(event.target.value); apply(defaultFilters); }}>
          {terms.filter(t => /^\d{4}-[12]$/.test(t.value)).map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </label>
    </div>}
    {status === 'loading' && loading}
    {status === 'error' && failure}
    {status === 'ready' && tab === 'exams' && (detailExam ? <section className="student-records__exam-detail">
      <div className="student-records__exam-detail-card"><h2>{detailExam.subject}</h2>{detailExam.teacher && <p>{detailExam.teacher}</p>}<p>{groupCode}{detailExam.lessonType ? ` · ${detailExam.lessonType}` : ''}</p></div>
      {!upcoming(detailExam) ? <div className="student-records__exam-detail-card">
        <h2>Итоговый результат</h2>
        {error ? failure : !book ? loading : <>
          <dl><div><dt>Итог за семестр</dt><dd>{resultFor(detailExam)?.mark ?? 'Ещё не опубликован'}</dd></div></dl>
          <p>{[detailExam.lessonType, shortDate(detailExam.date), 'Зачётная книжка UniFlow'].filter(Boolean).join(' · ')}</p>
        </>}
      </div> : <>
      <div className="student-records__exam-detail-card"><h2>Дата и место</h2><dl><div><dt>Дата</dt><dd>{dayLabel(detailExam.date)}</dd></div><div><dt>Время</dt><dd>{detailExam.startsAt.slice(0, 5)}–{detailExam.endsAt.slice(0, 5)}</dd></div>{detailExam.room && <div><dt>Место</dt><dd>{detailExam.room}</dd></div>}</dl></div>
      {error ? failure : !book ? loading : <>
        {preparationCourses.map(course => <CourseResources key={course.id} course={course} api={api} notices={false} title="Материалы для подготовки" />)}
        {preparationCourses.flatMap(course => course.examQuestions?.length ? [
          <section key={course.id} className="student-records__exam-detail-card">
            <h2>Экзаменационные вопросы</h2>
            <ol>{course.examQuestions.map((question, index) => <li key={index}>{question}</li>)}</ol>
          </section>,
        ] : [])}
        <section className="student-records__exam-detail-card">
          <h2>Тренировочные тесты</h2>
          {training.length ? <p>Тренировочная попытка не изменит оценку.</p> : <p>Тренировочные тесты пока не опубликованы.</p>}
          {training.map(quiz => <div key={quiz.id} className="student-records__training">
            <strong>{quiz.title}</strong>
            <p>{quiz.subject} · Вопросов {quiz.total} · {quiz.minutes ? quiz.minutes + ' мин' : 'Без ограничения времени'}</p>
            <button className="student-records__prepare" onClick={() => onQuiz(quiz.id)}>Пройти тренировочный тест</button>
          </div>)}
        </section>
        {preparationCourses.map(course => <CourseResources key={course.id} course={course} api={api} notices title="От преподавателя" />)}
      </>}
      </>}
    </section> : <div className="student-records__exam-layout">
      {nextExam && <section className="student-records__next-wrap"><button type="button" className="student-records__next-exam" onClick={() => setDetailExam(nextExam)}><div className="student-records__next-label"><CalendarDays size={16} /> Ближайший экзамен</div><h2>{shortDate(nextExam.date)}</h2><strong>{nextExam.subject}</strong><div className="student-records__exam-meta"><span>{nextExam.startsAt.slice(0, 5)}</span><span>·</span><span>{nextExam.room || 'Аудитория уточняется'}</span></div></button><button className="student-records__prepare" onClick={() => setDetailExam(nextExam)}>К подготовке</button></section>}
      <section className="student-records__section"><div className="student-records__section-heading"><h2>Расписание сессии</h2><span>{futureExams.length}</span></div>
        {futureExams.length ? <div className="student-records__exam-list">{futureExams.map((item) => <button type="button" className="student-records__exam student-records__exam-button" key={item.id} onClick={() => setDetailExam(item)}><div className="student-records__exam-date"><strong>{new Date(`${item.date}T12:00:00`).getDate()}</strong><span>{new Date(`${item.date}T12:00:00`).toLocaleDateString('ru-RU', { month: 'short' })}</span></div><div className="student-records__exam-copy"><span className="student-records__exam-type">{item.lessonType || 'Экзамен'}</span><h3>{item.subject}</h3><p><Clock3 size={14} />{item.startsAt.slice(0, 5)} · {item.room || 'Место уточняется'}</p></div><ArrowRight className="student-records__exam-arrow" size={17} /></button>)}</div> : <div className="student-records__empty"><div className="student-records__empty-icon"><CalendarDays /></div><h2>Экзамены не опубликованы</h2><p>Когда расписание сессии появится, оно будет показано здесь.</p></div>}
      </section>
      {!!completedExams.length && <section className="student-records__section"><div className="student-records__section-heading"><h2>Прошедшие</h2><span>{completedExams.length}</span></div><div className="student-records__discipline-list">{completedExams.map((item) => <button type="button" className="student-records__discipline student-records__discipline-button" key={item.id} onClick={() => setDetailExam(item)}><span className="student-records__exam-date"><strong>{new Date(`${item.date}T12:00:00`).getDate()}</strong><span>{new Date(`${item.date}T12:00:00`).toLocaleDateString('ru-RU', { month: 'short' })}</span></span><span className="student-records__discipline-name"><strong>{item.subject}</strong><small>{dayLabel(item.date)}</small></span><span className="student-records__completed-badge">{error ? 'Ошибка загрузки' : !book ? 'Загрузка…' : resultFor(item)?.mark ?? 'Нет итога'}</span></button>)}</div></section>}
    </div>)}
  </div>;

  if (error) return failure;
  if (!book) return loading;
  const subjects = subjectsForTerm(term, courses, assignments, results, quizzes);
  const selected = subjects.find(row => row.name === detail);
  const open = (name: string) => {
    setDetail(name);
    window.scrollTo(0, 0);
  };
  const openWork = (work: Work) => {
    if (work.assignment) onAssignment(work.assignment);
    else if (work.quizId) onQuiz(work.quizId);
  };

  if (selected) {
    const exam = futureExams.find(e => e.subject === detail);
    const session = exam ?? completedExams.find(e => e.subject === detail);
    const summary = selected.mark ? <div className="gb-summary">
      <small>Итог за семестр</small>
      <strong>{selected.mark} <span>{['', '', 'Неудовлетворительно', 'Удовлетворительно', 'Хорошо', 'Отлично'][selected.mark]}</span></strong>
      {session && <small>{session.lessonType || 'Экзамен'} · {format(session.date, 'long')}</small>}
    </div> : exam && <button className="gb-summary" onClick={() => {
      setDetail('');
      setTab('exams');
      setDetailExam(exam);
    }}>
      <small>Ближайший экзамен<span className="student-home__artwork"><Artwork name="exam" /></span></small>
      <strong>{shortDate(exam.date)}</strong>
      <small>{[exam.startsAt.slice(0, 5), exam.room].filter(Boolean).join(' · ')}</small>
    </button>;
    return <div className="grade-book gb-detail">
      <header><button aria-label="Назад" onClick={() => open('')}><img alt="" src="/design-system/grades/ArrowLeft.svg" /></button>
        <h1>{mobile ? 'Результаты' : 'Результаты по дисциплине'}</h1>
      </header>
      <section className="gb-panel gb-info">
        <div><h2>{detail}</h2>{selected.teacher && <p>{selected.teacher}</p>}
          <small>{[groupCode, semesterName(term, courses, currentTerm, semester).split(' · ')[0], session?.lessonType].filter(Boolean).join(' · ')}</small>
        </div><LessonArt subject={detail} />
        {mobile && summary}
      </section>
      {examStatus === 'error' && failure}
      {examStatus === 'loading' && !selected.mark && loading}
      {!mobile && summary && <aside className="gb-panel">{summary}</aside>}
      <section className="gb-panel gb-works">
        <h2>Все работы<small>{selected.works.length}</small></h2>
        {selected.works.map(work => <button className="gb-row" key={work.assignment?.id ?? 'quiz' + work.quizId} onClick={() => openWork(work)}>
          <WorkArt type={work.type} />
          <span>{work.title}<small>{format(work.date, 'long')}</small></span>
          <em className={!checked(work) ? 'waiting' : work.outcome === 'failed' ? 'failed' : ''}>{resultLabel(work)}</em>
        </button>)}
        {!selected.works.length && <p>Сданных работ пока нет</p>}
      </section>
    </div>;
  }

  const rows = subjects.filter(row => !filters.subject || filters.subject === row.name)
    .filter(row => {
      if (filters.status === 1) return row.mark || row.works.some(checked);
      if (filters.status === 2) return row.works.some(w => !checked(w));
      return true;
    });
  const recent = rows.flatMap(row => row.works.filter(checked).map(work => ({ work, name: row.name })))
    .sort((a, b) => Date.parse(b.work.date) - Date.parse(a.work.date)).slice(0, 4);

  return <div className="grade-book">
    <GradeFilters filters={filters} apply={apply} names={subjects.map(row => row.name)}
      term={term} terms={terms} changeTerm={value => { setTerm(value); apply(defaultFilters); }}
      exams={() => setTab('exams')} mobile={mobile} />
    {filters.status !== 2 && recent.length > 0 && <section className="gb-panel gb-recent">
      <h2>Последние результаты</h2>
      <div>{recent.map(({ name, work }) => <button className="student-home__grade-card" key={work.assignment?.id ?? 'quiz' + work.quizId}
        onClick={() => work.type === 'Лабораторная' || work.quizId ? openWork(work) : open(name)}>
        <div>{work.type}<WorkArt type={work.type} /></div>
        <strong>{resultLabel(work, true)}</strong><b>{work.title}</b><small>{name} · {shortDate(work.date)}</small>
      </button>)}</div>
    </section>}
    <section className="gb-panel gb-subjects">
      <h2>{mobile ? 'Дисциплины' : 'Результаты по дисциплинам'}<small>{rows.length}</small></h2>
      {rows.map(row => {
        const total = row.works.length;
        const graded = row.works.filter(checked).length;
        const count = total - graded;
        const pending = new Intl.PluralRules('ru').select(count);
        const progress = filters.status === 2
          ? count + ' ' + (pending === 'one' ? 'работа' : pending === 'few' ? 'работы' : 'работ') + ' на проверке'
          : total ? 'Проверено ' + graded + ' из ' + total : row.mark ? 'Итог за семестр' : 'Сданных работ пока нет';
        return <button key={row.name} className="gb-row" onClick={() => open(row.name)}>
          <LessonArt subject={row.name} />
          <span>{row.name}<small>{!mobile && row.teacher && row.teacher + ' · '}{progress}</small></span>
          {row.mark && <em className={row.mark === 2 ? 'failed' : ''}>{row.mark}</em>}
          <b aria-hidden="true">→</b>
        </button>;
      })}
      {!rows.length && <p>{filters.status || filters.subject ? 'Нет результатов с такими фильтрами' : 'Результатов за семестр пока нет'}</p>}
    </section>
  </div>;
}
