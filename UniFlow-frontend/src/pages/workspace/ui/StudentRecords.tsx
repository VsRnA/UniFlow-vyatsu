import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, MapPin, RefreshCw, SlidersHorizontal, GraduationCap } from 'lucide-react';
import { apiRequest } from '../../../shared/api';
import './student-records.css';
import { academicTerm, examRange } from '../model/terms';
import { universityTime } from '../model/calendar';

type Result = { id: number; subject: string; mark: number; term: string };
type Exam = {
  id: number;
  date: string;
  startsAt: string;
  endsAt: string;
  subject: string;
  lessonType?: string | null;
  teacher?: string | null;
  room?: string | null;
};
type Course = { id: number; name: string; termCode?: string | null };
type Assignment = { id: number; courseId: number; title: string; dueAt: string; myScore?: number; myOutcome?: 'passed' | 'failed'; mySubmissionState?: string };
type Props = { sessionToken: string; groupId: number; groupCode: string; initialTab?: 'grades' | 'exams'; onBack?: () => void; onPrepare?: () => void };
type Tab = 'grades' | 'exams';

const portalPath = (groupId: number) => `/portal/v1/groups/${groupId}/results`;
const coursePath = (groupCode: string) => `/academic/v1/courses?${new URLSearchParams({ groupCode })}`;
const termLabel = (term: string) => {
  const [yearText, half] = term.split('-');
  const year = Number(yearText);
  return Number.isFinite(year) ? `${year}/${year + 1} · ${half === '1' ? 'Осенний семестр' : 'Весенний семестр'}` : term;
};
const dayLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU', { timeZone: 'Europe/Kirov', day: 'numeric', month: 'long', weekday: 'long' });
const shortDate = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU', { timeZone: 'Europe/Kirov', day: 'numeric', month: 'short' });

export default function StudentRecords({ sessionToken, groupId, groupCode, initialTab = 'grades', onBack, onPrepare }: Props) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [results, setResults] = useState<Result[]>();
  const [courses, setCourses] = useState<Course[]>();
  const [assignments, setAssignments] = useState<Assignment[]>();
  const [exams, setExams] = useState<Exam[]>();
  const { day, time } = universityTime(new Date());
  const currentTerm = academicTerm(day);
  const [term, setTerm] = useState(currentTerm);
  const [examStatus, setExamStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  const [detailCourse, setDetailCourse] = useState<string>();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [gradeStatus, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    setStatus('loading');
    setError('');
    Promise.all([
      apiRequest<Result[]>(portalPath(groupId), { token: sessionToken, signal }),
      apiRequest<Course[]>(coursePath(groupCode), { token: sessionToken, signal }),
    ]).then(async ([resultRows, courseRows]) => {
      const assignmentResults = await Promise.all(courseRows.map(async (course) => {
        const rows = await apiRequest<Assignment[]>(`/academic/v1/courses/${course.id}/assignments`, { token: sessionToken, signal });
        return rows.map((row) => ({ ...row, courseId: course.id }));
      }));
      if (signal.aborted) return;
      setResults(resultRows);
      setCourses(courseRows);
      setAssignments(assignmentResults.flat());
      setStatus('ready');
    }).catch((reason: unknown) => {
      if (signal.aborted) return;
      setError(reason instanceof Error ? reason.message : 'Не удалось загрузить данные');
      setStatus('error');
    });
    return () => controller.abort();
  }, [groupId, groupCode, sessionToken, revision]);

  const examTerm = /^\d{4}-[12]$/.test(term) ? term : currentTerm;
  useEffect(() => {
    if (tab !== 'exams') return;
    const controller = new AbortController();
    const { signal } = controller;
    setExamStatus('loading');
    const query = new URLSearchParams({ groupCode, kind: 'exam', ...examRange(examTerm) });
    apiRequest<Exam[]>('/academic/v1/schedule?' + query, { token: sessionToken, signal })
      .then(rows => {
        if (signal.aborted) return;
        setExams(rows);
        setExamStatus('ready');
      }).catch(() => {
        if (!signal.aborted) setExamStatus('error');
      });
    return () => controller.abort();
  }, [tab, groupCode, examTerm, sessionToken, revision]);

  const status = tab === 'grades' ? gradeStatus : examStatus;
  const terms = useMemo(() => {
    const values = new Set([currentTerm]);
    const year = Number(currentTerm.slice(0, 4));
    values.add(year + '-1');
    values.add((year - 1) + '-2');
    results?.forEach(row => values.add(row.term));
    courses?.forEach(course => { if (course.termCode) values.add(course.termCode); });
    return [...values].filter(value => tab === 'grades' || /^\d{4}-[12]$/.test(value)).sort().reverse();
  }, [results, courses, currentTerm, tab]);
  const termCourses = (courses ?? []).filter(course => !course.termCode || course.termCode === term);
  const withinTerm = (item: Assignment) => {
    const course = termCourses.find(c => c.id === item.courseId);
    return course && (course.termCode || academicTerm(universityTime(new Date(item.dueAt)).day) === term);
  };
  const activeResults = (results ?? []).filter((row) => !term || row.term === term);
  const latestAssignments = (assignments ?? []).filter(withinTerm).filter((item) => item.myScore !== undefined || item.myOutcome).sort((a, b) => Date.parse(b.dueAt) - Date.parse(a.dueAt));
  const coursesById = new Map((courses ?? []).map((course) => [course.id, course.name]));
  const visibleAssignments = latestAssignments.filter((item) => {
    if (selectedCourse !== 'all' && String(item.courseId) !== selectedCourse) return false;
    if (statusFilter === 'passed') return item.myOutcome === 'passed';
    if (statusFilter === 'failed') return item.myOutcome === 'failed';
    if (statusFilter === 'graded') return item.myScore !== undefined;
    return true;
  });
  const courseRows = termCourses.filter((course) => selectedCourse === 'all' || String(course.id) === selectedCourse);
  const upcoming = (item: Exam) => item.date > day || (item.date === day && item.endsAt > time);
  const futureExams = (exams ?? []).filter(upcoming).sort((a, b) => (a.date + a.startsAt).localeCompare(b.date + b.startsAt));
  const nextExam = futureExams[0];
  const completedExams = (exams ?? []).filter(item => !upcoming(item)).sort((a, b) => (b.date + b.startsAt).localeCompare(a.date + a.startsAt));

  return <main className="student-records">
    <header className="student-records__header">
      {onBack && <button className="student-records__back" onClick={onBack} aria-label="Назад"><ArrowLeft size={18} /></button>}
      <div><h1>{detailCourse ? coursesById.get(Number(detailCourse)) : 'Оценки и экзамены'}</h1></div>
      <button className="student-records__refresh" onClick={() => setRevision((value) => value + 1)} disabled={status === 'loading'} aria-label="Обновить"><RefreshCw size={18} /></button>
    </header>
    <div className="student-records__tabs" role="tablist" aria-label="Учебные результаты">
      <button role="tab" aria-selected={tab === 'grades'} className={tab === 'grades' ? 'is-active' : ''} onClick={() => setTab('grades')}>Оценки</button>
      <button role="tab" aria-selected={tab === 'exams'} className={tab === 'exams' ? 'is-active' : ''} onClick={() => setTab('exams')}>Экзамены</button>
    </div>
    <div className="student-records__filters">
      <label className="student-records__select-label"><span className="sr-only">Семестр</span><select value={tab === 'exams' ? examTerm : term} onChange={(event) => { setTerm(event.target.value); setSelectedCourse('all'); setDetailCourse(undefined); }}>
        {terms.length ? terms.map((item) => <option value={item} key={item}>{termLabel(item)}</option>) : <option value="">Семестр не выбран</option>}
      </select></label>
      {tab === 'grades' && <>
        <button className="student-records__filter-button" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={16} />Фильтры</button>
        <label className="student-records__select-label student-records__desktop-filter"><span className="sr-only">Дисциплина</span><select value={selectedCourse} onChange={(event) => setSelectedCourse(event.target.value)}><option value="all">Все дисциплины</option>{termCourses.map((course) => <option value={String(course.id)} key={course.id}>{course.name}</option>)}</select></label>
        <label className="student-records__select-label student-records__desktop-filter"><span className="sr-only">Статус</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">Все статусы</option><option value="graded">С оценкой</option><option value="passed">Зачтено</option><option value="failed">Не зачтено</option></select></label>
      </>}
    </div>
    {status === 'loading' && <div className="student-records__loading" aria-label="Загрузка"><span /><span /><span /></div>}
    {status === 'error' && <section className="student-records__empty" role="alert"><div className="student-records__empty-icon"><RefreshCw /></div><h2>Не удалось загрузить данные</h2><p>{tab === 'exams' ? 'Не удалось получить расписание экзаменов' : error}</p><button onClick={() => setRevision((value) => value + 1)}>Повторить</button></section>}
    {status === 'ready' && tab === 'grades' && (detailCourse ? <section className="student-records__section">
      <button className="student-records__detail-back" onClick={() => setDetailCourse(undefined)}><ArrowLeft size={16} />Все дисциплины</button>
      <section className="student-records__detail-card"><div className="student-records__discipline-icon"><GraduationCap size={22} /></div><h2>{coursesById.get(Number(detailCourse))}</h2><p>Результаты работ за выбранный семестр</p></section>
      <div className="student-records__section-heading"><h2>Все работы</h2><span>{latestAssignments.filter((item) => String(item.courseId) === detailCourse).length}</span></div>
      <div className="student-records__discipline-list">{latestAssignments.filter((item) => String(item.courseId) === detailCourse).map((item) => <article className="student-records__discipline" key={item.id}><span className="student-records__discipline-name"><strong>{item.title}</strong><small>{shortDate(item.dueAt.slice(0, 10))}</small></span><strong className="student-records__discipline-mark">{item.myScore ?? (item.myOutcome === 'passed' ? 'Зачёт' : 'Незачёт')}</strong></article>)}</div>
    </section> : <>
      <section className="student-records__section">
        <div className="student-records__section-heading"><h2>Последние результаты</h2><span>{visibleAssignments.length}</span></div>
        {visibleAssignments.length ? <div className="student-records__grade-strip">{visibleAssignments.slice(0, 8).map((item) => <article className="student-records__grade-card" key={item.id}>
          <div className="student-records__grade-mark">{item.myScore ?? (item.myOutcome === 'passed' ? 'Зачёт' : 'Незачёт')}</div><span className="student-records__grade-course">{coursesById.get(item.courseId) ?? 'Дисциплина'}</span><h3>{item.title}</h3><span className="student-records__grade-date">{shortDate(item.dueAt.slice(0, 10))}</span>
        </article>)}</div> : <div className="student-records__inline-empty">Оценок за работы пока нет</div>}
      </section>
      <section className="student-records__section">
        <div className="student-records__section-heading"><h2>Результаты по дисциплинам</h2><span>{activeResults.length}</span></div>
        {courseRows.length ? <div className="student-records__discipline-list">{courseRows.map((course) => { const finalResult = activeResults.find((item) => item.subject === course.name); const work = latestAssignments.filter((item) => item.courseId === course.id); const gradedCount = work.length; return <button className="student-records__discipline student-records__discipline-button" key={course.id} onClick={() => setDetailCourse(String(course.id))}><span className="student-records__discipline-icon"><GraduationCap size={19} /></span><span className="student-records__discipline-name"><strong>{course.name}</strong><small>Проверено {gradedCount} работ{finalResult ? ' · Итог за семестр опубликован' : ''}</small></span>{finalResult && <strong className="student-records__discipline-mark">{finalResult.mark}</strong>}<ArrowRight className="student-records__row-arrow" size={17} /></button>})}</div> : activeResults.length ? <div className="student-records__discipline-list">{activeResults.map((item) => <article className="student-records__discipline" key={item.id}><span className="student-records__discipline-icon"><GraduationCap size={19} /></span><span className="student-records__discipline-name"><strong>{item.subject}</strong><small>Итог за семестр</small></span><strong className="student-records__discipline-mark">{item.mark}</strong></article>)}</div> : <div className="student-records__empty"><div className="student-records__empty-icon"><GraduationCap /></div><h2>Результатов пока нет</h2><p>Оценки появятся здесь после публикации преподавателем.</p></div>}
      </section>
    </>)}
    {status === 'ready' && tab === 'exams' && <>
      {nextExam && <section className="student-records__next-wrap"><div className="student-records__next-exam"><div className="student-records__next-label"><CalendarDays size={16} /> Ближайший экзамен</div><h2>{shortDate(nextExam.date)}</h2><strong>{nextExam.subject}</strong><div className="student-records__exam-meta"><span>{nextExam.startsAt.slice(0, 5)}</span><span>·</span><span>{nextExam.room || 'Аудитория уточняется'}</span></div></div>{onPrepare && <button className="student-records__prepare" onClick={onPrepare}>К подготовке</button>}</section>}
      <section className="student-records__section"><div className="student-records__section-heading"><h2>Расписание сессии</h2><span>{futureExams.length}</span></div>
        {futureExams.length ? <div className="student-records__exam-list">{futureExams.map((item) => <article className="student-records__exam" key={item.id}><div className="student-records__exam-date"><strong>{new Date(`${item.date}T12:00:00`).getDate()}</strong><span>{new Date(`${item.date}T12:00:00`).toLocaleDateString('ru-RU', { month: 'short' })}</span></div><div className="student-records__exam-copy"><span className="student-records__exam-type">{item.lessonType || 'Экзамен'}</span><h3>{item.subject}</h3><p><Clock3 size={14} />{item.startsAt.slice(0, 5)} · {item.room || 'Место уточняется'}</p></div><ArrowRight className="student-records__exam-arrow" size={17} /></article>)}</div> : <div className="student-records__empty"><div className="student-records__empty-icon"><CalendarDays /></div><h2>Экзамены не опубликованы</h2><p>Когда расписание сессии появится, оно будет показано здесь.</p></div>}
      </section>
      {!!completedExams.length && <section className="student-records__section"><div className="student-records__section-heading"><h2>Завершённые</h2><span>{completedExams.length}</span></div><div className="student-records__discipline-list">{completedExams.map((item) => <article className="student-records__discipline" key={item.id}><span className="student-records__exam-date"><strong>{new Date(`${item.date}T12:00:00`).getDate()}</strong><span>{new Date(`${item.date}T12:00:00`).toLocaleDateString('ru-RU', { month: 'short' })}</span></span><span className="student-records__discipline-name"><strong>{item.subject}</strong><small>{dayLabel(item.date)}</small></span><span className="student-records__completed-badge">Завершён</span></article>)}</div></section>}
    </>}
    {filtersOpen && <div className="student-records__overlay" role="presentation" onClick={() => setFiltersOpen(false)}><section className="student-records__filter-dialog" role="dialog" aria-modal="true" aria-labelledby="records-filter-title" onClick={(event) => event.stopPropagation()}><div className="student-records__dialog-heading"><h2 id="records-filter-title">Фильтры</h2><button onClick={() => setFiltersOpen(false)} aria-label="Закрыть">×</button></div><label>Дисциплина<select value={selectedCourse} onChange={(event) => setSelectedCourse(event.target.value)}><option value="all">Все дисциплины</option>{termCourses.map((course) => <option value={String(course.id)} key={course.id}>{course.name}</option>)}</select></label><label>Статус<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">Все статусы</option><option value="graded">С оценкой</option><option value="passed">Зачтено</option><option value="failed">Не зачтено</option></select></label><button className="student-records__apply-filter" onClick={() => setFiltersOpen(false)}>Показать результаты</button></section></div>}
  </main>;
}
