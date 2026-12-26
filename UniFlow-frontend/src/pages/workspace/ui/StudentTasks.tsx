import { useState } from 'react';
import { Artwork } from '../../../shared/ui';
import { universityTime } from '../model/calendar';
import type { Assignment } from '../model/learning';
import { states } from './Learning';

type Props = { items?: Assignment[]; open: (task: Assignment) => void };

function status(task: Assignment) {
  if (task.myScore !== undefined) return 'Балл: ' + task.myScore;
  if (task.myOutcome) return task.myOutcome === 'passed' ? 'Зачёт' : 'Незачёт';
  if (task.mySubmissionState && task.mySubmissionState !== 'pending') return states[task.mySubmissionState];
  return Date.parse(task.dueAt) <= Date.now() ? 'Срок истёк' : 'К сдаче';
}

export function TaskRows({ items, open, compact = false }: Props & { compact?: boolean }) {
  if (!items) return <p>Загрузка заданий…</p>;
  if (!items.length) return <p>Заданий пока нет</p>;
  const today = universityTime(new Date()).day;
  return <div>{items.map((task) => {
    const due = new Date(task.dueAt);
    const { day, time } = universityTime(due);
    const artwork = /лаборатор/i.test(task.title) ? 'laboratory' : /эссе/i.test(task.title) ? 'essay' : 'practice';
    return (
      <button key={task.id} className="student-home__assignment" onClick={() => open(task)}>
        <span className="student-home__artwork"><Artwork name={artwork} /></span>
        <span className="student-home__assignment-copy">
          <b>{task.title}</b>
          <small>{task.courseName}</small>
          {!compact && <small className="task-status">{status(task)}</small>}
        </span>
        <span className="student-home__due">
          <b>{day === today ? 'Сегодня' : due.toLocaleDateString('ru-RU', { timeZone: 'Europe/Kirov', day: 'numeric', month: 'short' })}</b>
          <small>{time.slice(0, 5)}</small>
        </span>
      </button>
    );
  })}</div>;
}

export function StudentTasks({ items, open, tests }: Props & { tests: () => void }) {
  const [filters, showFilters] = useState(false);
  const [course, selectCourse] = useState('');
  const courses = new Map(items?.map(task => [String(task.courseId), task.courseName]));
  const visible = items?.filter(task => !course || String(task.courseId) === course);
  const groups = new Map<string, Assignment[]>([['К выполнению', []], ['На проверке', []], ['Завершённые', []]]);
  for (const task of visible || []) {
    const done = task.myScore !== undefined || task.myOutcome || task.mySubmissionState === 'accepted';
    const group = done ? 'Завершённые' : task.mySubmissionState === 'submitted' ? 'На проверке' : 'К выполнению';
    groups.get(group)?.push(task);
  }
  return (
    <div className="live-stack student-tasks">
      <section className="student-home__section live-stack">
        <div className="live-actions">
          <h2>Задания</h2>
          <button aria-expanded={filters} onClick={() => showFilters(!filters)}>Фильтры{course && ' · 1'}</button>
        </div>
        {filters && <select aria-label="Курс" value={course} onChange={event => selectCourse(event.target.value)}>
          <option value="">Все курсы</option>
          {[...courses].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>}
        <div className="student-schedule__view-switch">
          <button className="is-selected" aria-current="page" onClick={() => selectCourse('')}>Работы</button>
          <button onClick={tests}>Тесты</button>
        </div>
      </section>
      {!visible?.length && <section className="student-home__section"><TaskRows items={visible} open={open} /></section>}
      {[...groups].map(([label, rows]) => rows.length > 0 && (
        <section key={label} className="student-home__section">
          <div className="live-actions"><h2>{label}</h2><small>{rows.length}</small></div>
          <TaskRows items={rows} open={open} />
        </section>
      ))}
    </div>
  );
}
