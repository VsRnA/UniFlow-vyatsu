import type { Quiz } from './Portal';
import { useState } from 'react';
import { Artwork } from '../../../shared/ui';
import { universityTime } from '../model/calendar';
import type { Assignment } from '../model/learning';
import { states } from './Learning';

type Props = { items?: Assignment[]; open: (task: Assignment) => void };

function status(task: Assignment) {
  if (task.myScore !== undefined) return 'Балл: ' + task.myScore;
  if (task.myOutcome) return task.myOutcome === 'passed' ? 'Зачёт' : 'Незачёт';
  if (assignmentGroup(task) === 'Просроченные') return 'Срок истёк';
  if (task.mySubmissionState && task.mySubmissionState !== 'pending') return states[task.mySubmissionState];
  return 'К сдаче';
}

export function TaskRows({ items, open, compact = false, courseView = false }: Props & { compact?: boolean; courseView?: boolean }) {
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
          <small>{courseView ? task.details?.topic || task.instructions.split('\n')[0] : task.courseName}</small>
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

const groups = ['К выполнению', 'На проверке', 'Завершённые', 'Просроченные'] as const;
type Group = typeof groups[number];

function assignmentGroup(task: Assignment): Group {
  if (task.myScore !== undefined || task.myOutcome || task.mySubmissionState === 'accepted') return 'Завершённые';
  if (task.mySubmissionState === 'submitted') return 'На проверке';
  if (task.mySubmissionState === 'expired' || Date.parse(task.myRevisionDueAt ?? task.dueAt) <= Date.now()) return 'Просроченные';
  return 'К выполнению';
}

function quizGroup(quiz: Quiz): Group {
  const attempt = quiz.attempts[0];
  if (!attempt) return 'К выполнению';
  if (attempt.score !== null) return 'Завершённые';
  return Date.parse(attempt.deadline) <= Date.parse(quiz.serverTime) ? 'Просроченные' : 'К выполнению';
}

function quizStatus(quiz: Quiz) {
  const attempt = quiz.attempts[0];
  if (!attempt) return 'Доступен';
  if (attempt.score !== null) return attempt.score + ' из ' + quiz.total;
  return quizGroup(quiz) === 'Просроченные' ? 'Срок истёк' : 'В процессе';
}

export function StudentTasks({ items, open, quizzes, tests, failed }: Props & {
  failed: boolean;
  quizzes?: Quiz[];
  tests: (id: number) => void;
}) {
  const [filters, showFilters] = useState(false);
  const [course, selectCourse] = useState('');
  const [group, selectGroup] = useState('');
  const [tab, selectTab] = useState('Все');
  const courses = new Map(items?.map(task => [String(task.courseId), task.courseName]));
  const works = tab === 'Тесты' ? [] : items?.filter(task => !course || String(task.courseId) === course);
  const available = tab === 'Работы' || course ? [] : quizzes;
  const count = Number(!!course) + Number(!!group);
  const sections = groups.map(label => {
    if (group && group !== label) return null;
    const rows = works?.filter(task => assignmentGroup(task) === label) ?? [];
    const groupQuizzes = available?.filter(quiz => quizGroup(quiz) === label) ?? [];
    const total = rows.length + groupQuizzes.length;
    if (!total) return null;
    return (
      <section key={label} className="student-home__section task-group" data-group={label}>
        <div className="live-actions"><h2>{label}</h2><small>{total}</small></div>
        {!!rows.length && <TaskRows items={rows} open={open} />}
        {groupQuizzes.map(quiz => (
          <button key={quiz.id} className="student-home__assignment" onClick={() => tests(quiz.id)}>
            <span className="student-home__artwork"><Artwork name="test" /></span>
            <span className="student-home__assignment-copy">
              <b>{quiz.title}</b>
              <small className="task-status quiz-status">{quizStatus(quiz)}</small>
              <small>Тест · Вопросов: {quiz.total} · {quiz.minutes} мин</small>
            </span>
          </button>
        ))}
      </section>
    );
  });
  const primary = sections[0];
  const secondary = sections.slice(1);
  return (
    <div className="live-stack student-tasks">
      <section className="student-home__section task-controls">
        <div className="live-actions">
          <h2>Задания</h2>
          <button aria-expanded={filters} onClick={() => showFilters(!filters)}>Фильтры{count > 0 && ' · ' + count}</button>
        </div>
        <div className="student-schedule__view-switch">
          {['Все', 'Работы', 'Тесты'].map(label => (
            <button key={label} className={tab === label ? 'is-selected' : ''} aria-pressed={tab === label}
              onClick={() => { selectTab(label); if (label === 'Тесты') selectCourse(''); }}>{label}</button>
          ))}
        </div>
        <div className={'task-filters' + (filters ? ' is-open' : '')}>
          {tab !== 'Тесты' && <select aria-label="Дисциплина" value={course} onChange={event => selectCourse(event.target.value)}>
            <option value="">Все дисциплины</option>
            {[...courses].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>}
          <select aria-label="Статус" value={group} onChange={event => selectGroup(event.target.value)}>
            <option value="">Все статусы</option>
            {groups.map(label => <option key={label}>{label}</option>)}
          </select>
        </div>
      </section>
      {!failed && (!works || !available) && <p>Загрузка заданий…</p>}
      {works && available && !sections.some(Boolean) && <section className="student-home__section">Заданий не найдено</section>}
      <div className="live-stack task-columns">
        {primary}
        {secondary.some(Boolean) && <div className="live-stack">{secondary}</div>}
      </div>
    </div>
  );
}
