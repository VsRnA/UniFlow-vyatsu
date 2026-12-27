import { listAssignmentSubmissions } from '../../../shared/api/academic.generated';
import { useState } from 'react';
import { assignmentPath, dateTime, useData, type Api, type Assignment, type Grade, type Member, type Submission } from '../model/learning';
import { latestWorks, type Column, type Work } from '../model/reviews';
import { Artwork } from '../../../shared/ui';
import { states } from './Learning';

export function useColumns(api: Api, tasks: Assignment[] | undefined, grades: boolean) {
  const key = tasks ? JSON.stringify([grades, tasks]) : '';
  return useData(api, key, async signal => {
    const queue = (tasks ?? []).values();
    const columns: Column[] = [];
    async function worker() {
      for (const task of queue) {
        signal.throwIfAborted();
        const path = assignmentPath(task.id);
        const submissions = await listAssignmentSubmissions({ assignmentId: task.id }, api.token, signal);
        const marks = grades ? await api.get<Grade[]>(path + '/grades', signal) : [];
        columns.push({ task, submissions, grades: marks });
      }
    }
    await Promise.all(Array.from({ length: 4 }, worker));
    return columns.sort((a, b) => a.task.id - b.task.id);
  });
}

type Open = (task: Assignment, userId: number) => void;

function submissionDate(value: string) {
  return new Date(value).toLocaleDateString('ru-RU', { timeZone: 'Europe/Kirov', day: 'numeric', month: 'short' });
}

function submissionTime(value: string) {
  return new Date(value).toLocaleTimeString('ru-RU', { timeZone: 'Europe/Kirov', hour: '2-digit', minute: '2-digit' });
}

export function WorkList({ works, open, groupCode }: { works: Work[]; open: Open; groupCode?: string }) {
  return <>{works.map(({ submission, task, name }) => (
    <button className="teacher-row teacher-row-button work-row" key={submission.id}
      onClick={() => open(task, submission.userId)}>
      {groupCode ? <>
        <span className="student-home__artwork"><Artwork name={/лаборатор/i.test(task.title) ? 'laboratory' : 'practice'} /></span>
        <span><b>{name}</b><small>{task.courseName} · {groupCode}</small></span>
        <time dateTime={submission.submittedAt}>{submissionDate(submission.submittedAt)}<small>{submissionTime(submission.submittedAt)}</small></time>
        <span><b>{task.title}</b><small>{states[submission.state]} · Попытка {submission.attemptNumber}</small></span>
        <span className="review-open">{submission.state === 'submitted' ? 'Проверить' : 'Открыть'}</span>
      </> : <>
      <span><b>{name}</b><small>{task.courseName} · {task.title}</small></span>
      <span><b>{states[submission.state]}</b><small>{dateTime(submission.submittedAt)}</small></span>
      </>}
    </button>
  ))}</>;
}

export function Journal({ columns, members, open }: { columns: Column[]; members: Member[]; open: Open }) {
  const [course, selectCourse] = useState('');
  const [query, search] = useState('');
  const courses = new Map(columns.map(({ task }) => [task.courseId, task.courseName]));
  const visible = columns.filter(({ task }) => !course || String(task.courseId) === course);
  const students = members.filter(m => m.role !== 'teacher' &&
    (m.lastName + ' ' + m.firstName).toLowerCase().includes(query.trim().toLowerCase()));
  const data = visible.map(column => {
    const marks = new Map<number, Grade>();
    for (const grade of column.grades) {
      if ((marks.get(grade.userId)?.id ?? 0) < grade.id) marks.set(grade.userId, grade);
    }
    const submissions = new Map(latestWorks([column], members).map(w => [w.submission.userId, w.submission.state]));
    return { task: column.task, marks, submissions };
  });
  return <section className="teacher-card teacher-journal">
    <div className="teacher-review-filter">
      <label><input placeholder="Поиск по студенту" aria-label="Поиск по студенту" value={query} onChange={e => search(e.target.value)} /></label>
      <select aria-label="Курс" value={course} onChange={e => selectCourse(e.target.value)}>
        <option value="">Все курсы</option>
        {[...courses].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </div>
    {!data.length ? <p>Нет опубликованных заданий</p> : !students.length ? <p>Студенты не найдены</p> : <>
      <p>НС — не сдано · … — на проверке</p>
      <div className="journal-scroll"><table>
        <thead><tr><th>Студент</th>{data.map(({ task }) => <th key={task.id}>{task.title}</th>)}</tr></thead>
        <tbody>{students.map(m => <tr key={m.userId}>
          <th scope="row">{m.lastName} {m.firstName}</th>
          {data.map(({ task, marks, submissions }) => {
            const grade = marks.get(m.userId);
            const state = submissions.get(m.userId);
            const label = grade ? grade.score ?? (grade.outcome === 'passed' ? 'Зачёт' : 'Незачёт')
              : state === 'submitted' ? '…' : state ? states[state] : 'НС';
            return <td key={task.id}><button onClick={() => open(task, m.userId)}>{label}</button></td>;
          })}
        </tr>)}</tbody>
      </table></div>
    </>}
  </section>;
}
