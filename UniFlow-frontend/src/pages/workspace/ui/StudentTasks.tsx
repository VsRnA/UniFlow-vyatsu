import { openDialog } from './openDialog';
import type { Quiz } from '../../../shared/api/academic.generated';
import './student-tasks.css';
import { useEffect, useRef, useState } from 'react';
import { Artwork } from '../../../shared/ui';
import { universityTime } from '../model/calendar';
import type { Assignment } from '../model/learning';
import { states } from './Learning';

type Props = { items?: Assignment[]; open: (task: Assignment) => void };

type RowTask = Pick<Assignment, 'id' | 'courseId' | 'title' | 'dueAt'> & Partial<Assignment>;

function status(task: RowTask) {
  if (task.myScore !== undefined) return 'Балл: ' + task.myScore;
  if (task.myOutcome) return task.myOutcome === 'passed' ? 'Зачёт' : 'Незачёт';
  if (assignmentGroup(task) === 'Просроченные') return 'Срок истёк';
  if (task.mySubmissionState && task.mySubmissionState !== 'pending') return states[task.mySubmissionState];
  return 'К сдаче';
}

export function TaskRows<T extends RowTask>({ items, open, compact = false, courseView = false }: { items?: T[]; open: (item: T) => void; compact?: boolean; courseView?: boolean }) {
  if (!items) return <p>Загрузка заданий…</p>;
  if (!items.length) return <p>Заданий пока нет</p>;
  const today = universityTime(new Date()).day;
  return <div>{items.map((task) => {
    const due = new Date(task.myRevisionDueAt ?? task.dueAt);
    const { day, time } = universityTime(due);
    const group = assignmentGroup(task);
    const label = courseView && group === 'Завершённые' ? 'Проверено' : status(task);
    const artwork = /лаборатор/i.test(task.title) ? 'laboratory' : /эссе/i.test(task.title) ? 'essay' : 'practice';
    return (
      <button key={task.id} className="student-home__assignment" onClick={() => open(task)}>
        <span className="student-home__artwork"><Artwork name={artwork} /></span>
        <span className="student-home__assignment-copy">
          <b>{task.title}</b>
          <small>{courseView ? task.details?.topic || task.instructions?.split('\n')[0] : task.courseName}</small>
          {!compact && <small className="task-status" data-state={group} data-today={day === today}>{label}</small>}
        </span>
        <span className="student-home__due">
          <b>{day === today ? 'Сегодня' : due.toLocaleDateString('ru-RU', { timeZone: 'Europe/Kirov', day: 'numeric', month: 'short' })}</b>
          <small>{time.slice(0, 5)}</small>
        </span>
      </button>
    );
  })}</div>;
}

const groups = ['К выполнению', 'Предстоящие', 'На проверке', 'Завершённые', 'Просроченные'] as const;
type Group = typeof groups[number];

function assignmentGroup(task: RowTask): Group {
  if (task.myScore !== undefined || task.myOutcome || task.mySubmissionState === 'accepted') return 'Завершённые';
  if (task.mySubmissionState === 'submitted') return 'На проверке';
  if (task.mySubmissionState === 'expired' || Date.parse(task.myRevisionDueAt ?? task.dueAt) <= Date.now()) return 'Просроченные';
  return 'К выполнению';
}

type Row = {
  key: string;
  title: string;
  subject?: string | null;
  group: Group;
  label: string;
  artwork: 'test' | 'practice' | 'laboratory' | 'essay';
  date?: string | null;
  info?: string;
  activate: () => void;
};

function quizRow(quiz: Quiz, tests: (id: number) => void, elapsed: number): Row {
  const attempt = quiz.attempts[0];
  const now = Date.parse(quiz.serverTime) + elapsed;
  const deadline = attempt?.deadline ?? quiz.dueAt;
  let group: Group = 'К выполнению';
  let label = attempt ? 'В процессе' : 'Доступен';
  if (attempt?.score != null) {
    group = 'Завершённые';
    const best = Math.max(...quiz.attempts.map(row => row.score ?? 0));
    label = 'Пройден · ' + best + '/' + quiz.total;
  } else if (deadline && Date.parse(deadline) <= now) {
    group = 'Просроченные';
    label = 'Срок истёк';
  } else if (quiz.opensAt && Date.parse(quiz.opensAt) > now) {
    group = 'Предстоящие';
    label = 'Ещё не открыт';
  }
  const questions = new Intl.PluralRules('ru').select(quiz.total);
  const noun = questions === 'one' ? 'вопрос' : questions === 'few' ? 'вопроса' : 'вопросов';
  return {
    key: 'quiz-' + quiz.id, title: quiz.title, subject: quiz.subject, group, label, artwork: 'test',
    date: group === 'Предстоящие' ? quiz.opensAt : deadline,
    info: 'Тест · ' + quiz.total + ' ' + noun + (quiz.training ? ' · Тренировочный' : (quiz.minutes ? ' · ' + quiz.minutes + ' мин' : ' · Без таймера') + ' · В оценку'),
    activate: () => tests(quiz.id),
  };
}

function workRow(task: Assignment, open: Props['open']): Row {
  const group = assignmentGroup(task);
  const maximum = task.details?.maximum;
  let label = status(task);
  if (group === 'Просроченные') label = 'Просрочено';
  if (task.myScore !== undefined && maximum) label = task.myScore + ' из ' + maximum + ' баллов';
  return {
    key: 'work-' + task.id, title: task.title, subject: task.courseName, group, label,
    artwork: task.assignmentType === 'lab' || /лаборатор/i.test(task.title) ? 'laboratory' : /эссе/i.test(task.title) ? 'essay' : 'practice',
    date: task.myRevisionDueAt ?? task.dueAt, activate: () => open(task),
  };
}

function TaskItem({ row }: { row: Row }) {
  const due = row.date ? new Date(row.date) : null;
  return (
    <button className="student-home__assignment" onClick={row.activate}>
      <span className="student-home__artwork"><Artwork name={row.artwork} /></span>
      <span className="student-home__assignment-copy">
        <b>{row.title}</b>
        {row.subject && <small>{row.subject}</small>}
        <small className={'task-status' + (row.info ? ' quiz-status' : '')}>{row.label}</small>
        {row.info && <small className="task-info">{row.info}</small>}
      </span>
      {due && <time className="student-home__due" dateTime={due.toISOString()}>
        <b>{due.toLocaleDateString('ru-RU', { timeZone: 'Europe/Kirov', day: 'numeric', month: 'short' })}</b>
        <small>{universityTime(due).time.slice(0, 5)}</small>
      </time>}
    </button>
  );
}

const initial = { subject: '', status: '' };
const available = 'Доступные';

export function useTaskFilters() {
  const [filters, setFilters] = useState(initial);
  const [tab, selectTab] = useState('Все');
  return { filters, setFilters, tab, selectTab };
}

export function StudentTasks({ items, open, quizzes, tests, failed, selection }: Props & {
  selection: ReturnType<typeof useTaskFilters>;
  failed: boolean;
  quizzes?: Quiz[];
  tests: (id: number) => void;
}) {
  const sheet = useRef<HTMLDialogElement>(null);
  const { filters, setFilters, tab, selectTab } = selection;
  const [draft, setDraft] = useState(initial);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = Date.now();
    setElapsed(0);
    const timer = setInterval(() => setElapsed(Date.now() - start), 15000);
    return () => clearInterval(timer);
  }, [quizzes]);
  const all = [
    ...(items ?? []).map(item => workRow(item, open)),
    ...(quizzes ?? []).map(quiz => quizRow(quiz, tests, elapsed)),
  ];
  const subjects = [...new Set(all.map(row => row.subject).filter((name): name is string => !!name))];
  const rows = all.filter(row =>
    (tab === 'Все' || (tab === 'Тесты') === !!row.info) &&
    (!filters.subject || filters.subject === row.subject) &&
    (!filters.status || (filters.status === available ? row.label === 'Доступен' : row.group === filters.status))
  ).sort((a, b) => (a.date ? Date.parse(a.date) : Infinity) - (b.date ? Date.parse(b.date) : Infinity));
  const sections = groups.map(group => {
    const list = rows.filter(row => row.group === group);
    return list.length ? (
      <section key={group} className="student-home__section task-group" data-group={group}>
        <div className="live-actions"><h2>{group}</h2><small>{list.length}</small></div>
        {list.map(row => <TaskItem key={row.key} row={row} />)}
      </section>
    ) : null;
  });
  const primary = sections.slice(0, 2);
  const secondary = sections.slice(2);
  const active = filters.subject || filters.status;
  const loading = (tab !== 'Тесты' && !items) || (tab !== 'Работы' && !quizzes);
  const plural = new Intl.PluralRules('ru').select(rows.length);
  const noun = plural === 'one' ? 'задание' : plural === 'few' ? 'задания' : 'заданий';
  function controls(value: typeof initial, update: (next: typeof initial) => void) {
    return <>
      <select aria-label="Дисциплина" value={value.subject} onChange={event => update({ ...value, subject: event.target.value })}>
        <option value="">Все дисциплины</option>
        {subjects.map(name => <option key={name}>{name}</option>)}
      </select>
      <select aria-label="Статус" value={value.status} onChange={event => update({ ...value, status: event.target.value })}>
        <option value="">Все статусы</option>
        {[...groups, available].map(label => <option key={label}>{label}</option>)}
      </select>
    </>;
  }
  return (
    <div className="live-stack student-tasks">
      <section className="student-home__section task-controls">
        <div className="live-actions">
          <h2>Задания</h2>
          <button aria-haspopup="dialog" onClick={() => { setDraft(filters); openDialog(sheet.current); }}>Фильтры</button>
        </div>
        <div className="student-schedule__view-switch">
          {['Все', 'Работы', 'Тесты'].map(label => (
            <button key={label} className={tab === label ? 'is-selected' : ''} aria-pressed={tab === label}
              onClick={() => selectTab(label)}>{label}</button>
          ))}
        </div>
        <div className="task-filters">{controls(filters, setFilters)}</div>
      </section>
      <dialog ref={sheet} className="task-sheet" aria-labelledby="task-filter-title"
        onClick={event => { if (event.target === event.currentTarget) sheet.current?.close(); }}>
        <form method="dialog" onSubmit={() => setFilters(draft)}>
          <div className="live-actions"><h2 id="task-filter-title">Фильтры</h2>
            <button type="button" onClick={() => setDraft(initial)}>Сбросить</button>
          </div>
          {controls(draft, setDraft)}
          <button type="submit">Показать задания</button>
        </form>
      </dialog>
      {loading && !failed && <p role="status">Загрузка заданий…</p>}
      {!loading && !rows.length && <section className="student-home__section">Заданий не найдено</section>}
      <div className="live-stack task-columns">
        {primary.some(Boolean) && <div className="live-stack">{primary}</div>}
        {(secondary.some(Boolean) || active) && <div className="live-stack">
          {active && !loading && <section className="student-home__section task-summary">
            <h2>Найдено {rows.length} {noun}</h2>
            <p>{[filters.subject && 'Выбрана дисциплина «' + filters.subject + '»', filters.status && (filters.subject ? 'статус' : 'Выбран статус') + ' «' + filters.status + '»'].filter(Boolean).join(' и ')}.</p>
            <button onClick={() => setFilters(initial)}>Сбросить фильтры</button>
          </section>}
          {secondary}
        </div>}
      </div>
    </div>
  );
}
