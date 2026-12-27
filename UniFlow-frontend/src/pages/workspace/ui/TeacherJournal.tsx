import { freshness } from '../model/queryCache';
import { termName } from '../model/termName';
import { portalListQuizzes, portalListResults, getAttendanceHistory, listAttendanceRecords, type Course, type Quiz,
  listAssignmentGradesForTeacher, listAssignmentSubmissions } from '../../../shared/api/academic.generated';
import { useState } from 'react';
import { dateTime, useCachedData, useData, type Api, type Assignment, type Grade, type Member, type Submission } from '../model/learning';
import { latestWorks, type Column, type Work } from '../model/reviews';
import { Artwork } from '../../../shared/ui';
import { states } from './Learning';

export function useColumns(api: Api, tasks: Assignment[] | undefined, grades: boolean) {
  const key = tasks ? JSON.stringify([grades, tasks.map(item => item.id)]) : '';
  return useCachedData(api, key && 'columns:' + key, freshness.progress, async signal => {
    const queue = (tasks ?? []).values();
    const columns: Column[] = [];
    async function worker() {
      for (const task of queue) {
        signal.throwIfAborted();
        const submissions = await listAssignmentSubmissions({ assignmentId: task.id }, api.token, signal);
        const marks = grades ? await listAssignmentGradesForTeacher({ assignmentId: task.id }, api.token, signal) : [];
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

type JournalProps = {
  api: Api;
  groupId: number;
  groupCode: string;
  courses: Course[];
  columns: Column[];
  members: Member[];
  courseId?: number;
  selectCourse: (id?: number) => void;
  profile?: number;
  showProfile: (id: number) => void;
  attempts?: number;
  showAttempts: (id: number) => void;
  open: Open;
  selectTab: (tab: string) => void;
  changeGroup: () => void;
  attendance: () => void;
  back: () => void;
};

function bestScore(quiz: Quiz, id: number) {
  const values = quiz.attempts.flatMap(a => a.userId === id && a.score !== null ? [a.score] : []);
  return values.length ? Math.max(...values) : undefined;
}

export function Journal({ api, groupId, groupCode, courses, columns, members, courseId, selectCourse, profile,
  showProfile, attempts, showAttempts, open, selectTab, changeGroup, attendance, back }: JournalProps) {
  const [query, search] = useState('');
  const [debts, filter] = useState(false);
  const course = courses.find(c => c.id === courseId) ?? courses[0];
  const terms = [...new Set(courses.map(c => c.termCode ?? ''))];
  const quizzes = useData(api, String(groupId), signal => portalListQuizzes({ groupId }, api.token, signal));
  const tests = quizzes?.filter(q => !q.training && q.subject?.trim().toLowerCase() === course?.name.trim().toLowerCase()) ?? [];
  const student = members.find(m => m.userId === profile);
  const results = useCachedData(api, student ? 'results:' + groupId : '', freshness.progress, signal => portalListResults({ groupId }, api.token, signal));
  const latest = useData(api, student && course ? groupCode + ':' + course.id : '', async signal => {
    const sessions = await getAttendanceHistory({ groupCode }, api.token, signal);
    const lesson = sessions.filter(row => row.subject === course.name).sort((a,b) =>
      (b.date + b.startsAt).localeCompare(a.date + a.startsAt))[0];
    if (!lesson) return null;
    const marks = await listAttendanceRecords({ sessionId: lesson.sessionId }, api.token, signal);
    return { lesson, marks };
  });
  const visible = columns.filter(({ task }) => task.courseId === course?.id);
  const data = visible.map(column => {
    const marks = new Map<number, Grade>();
    for (const grade of column.grades) {
      if ((marks.get(grade.userId)?.id ?? 0) < grade.id) marks.set(grade.userId, grade);
    }
    const submissions = new Map(latestWorks([column], members).map(w => [w.submission.userId, w.submission.state]));
    const task = column.task;
    function label(id: number) {
      const grade = marks.get(id);
      const state = submissions.get(id);
      if (state === 'submitted') return '…';
      if (state === 'returned' || state === 'rejected') return states[state];
      if (grade) return grade.score ?? (grade.outcome === 'passed' ? 'Зачёт' : 'Незачёт');
      return state ? states[state] : Date.parse(task.dueAt) > Date.now() ? '—' : 'НС';
    }
    return { task, label };
  });
  const roster = members.filter(m => m.role !== 'teacher');
  const students = roster.filter(m =>
    query.trim().toLowerCase().split(/\s+/).every(word => (m.lastName + ' ' + m.firstName).toLowerCase().includes(word)) &&
    (!debts || data.some(d => ['НС', 'Незачёт', 'На доработку', 'Отклонено'].includes(String(d.label(m.userId)))) ||
      tests.some(q => q.dueAt && Date.parse(q.dueAt) < Date.now() && bestScore(q, m.userId) === undefined)));
  if (student && course) {
    const id = student.userId;
    const name = student.firstName + ' ' + student.lastName;
    const quiz = tests.find(q => q.id === attempts);
    const context = [course.name, groupCode, termName(course.termCode)].join(' · ');
    const rows = quiz?.attempts.filter(a => a.userId === id).sort((a,b) => a.deadline.localeCompare(b.deadline)) ?? [];
    const mark = latest?.marks.find(m => m.userId === id);
    const finals = results?.filter(r => r.userId === id && r.subject === course.name && (!course.termCode || r.term === course.termCode));
    return <div className="tc-detail journal-profile">
      <button className="teacher-back" onClick={back}>← {quiz ? 'К оценкам' : 'К журналу'}</button>
      {quiz ? <>
        <section><h2>{quiz.title}</h2><p>{context}</p><h2>{name}</h2>
          <h2>В журнале · {bestScore(quiz, id) ?? '—'} из {quiz.total} баллов</h2></section>
        <section><h2>История попыток</h2>
          {!rows.length ? <p>Попыток пока нет</p> : <ul>{rows.map((row, i) => <li key={i}>
            Попытка {i + 1} · {row.score === null ? 'Без оценки' : row.score + ' из ' + quiz.total}
            <br />{row.gradedAt ? dateTime(row.gradedAt) : 'Срок · ' + dateTime(row.deadline)}</li>).reverse()}</ul>}
        </section>
        <section><h2>Условия теста</h2><p>{quiz.total} вопросов · {quiz.minutes} минут на попытку</p>
          {quiz.dueAt && <p>Срок сдачи · {dateTime(quiz.dueAt)}</p>}
          <button className="tc-secondary" onClick={back}>К оценкам</button></section>
      </> : <>
        <section><h2>{name}</h2><p>{context}</p>
          <p>Оценено · {data.filter(d => typeof d.label(id) === 'number' || ['Зачёт', 'Незачёт'].includes(String(d.label(id)))).length}
            {' · На проверке · '}{data.filter(d => d.label(id) === '…').length}</p></section>
        <section><h2>Оценки</h2>
          {data.map(({ task, label }) => <button className="tc-entry" key={task.id} onClick={() => open(task, id)}>
            <Artwork name={task.assignmentType === 'lab' ? 'laboratory' : 'practice'} />
            <span>{task.title}<small>{label(id)} {task.details?.topic}</small></span><img src="/design-system/study/right.svg" alt="" /></button>)}
          {tests.map(q => <button className="tc-entry" key={q.id} onClick={() => showAttempts(q.id)}>
            <img src="/design-system/teacher/exam.svg" alt="" /><span>{q.title}<small>{bestScore(q,id) ?? '—'} из {q.total}</small></span>
            <img src="/design-system/study/right.svg" alt="" /></button>)}
          {!data.length && !tests.length && <p>Нет оценок</p>}</section>
        <section><h2>Посещаемость</h2>
          {latest ? <p>{latest.lesson.date} · {latest.lesson.lessonType}<br />
            {mark ? { present: 'Присутствовал', absent: 'Отсутствовал', claimed: 'Ожидает подтверждения' }[mark.state] : 'Без отметки'}</p>
            : <p>{latest === null ? 'Нет занятий' : !api.error && 'Загрузка…'}</p>}
          <button className="tc-secondary" onClick={attendance}>К занятиям группы</button></section>
        <section><h2>Итог за семестр</h2>{finals?.map(r => <p key={r.id}>{r.term} · {r.mark}</p>)}
          {finals?.length === 0 && <p>Итог не выставлен</p>}
          <button className="tc-secondary" onClick={() => selectTab('Итоги')}>Итоги группы</button></section>
      </>}
    </div>;
  }
  return <div className="tj-layout">
    <aside><section className="teacher-card review-controls">
      <h2>Журнал группы</h2>
      <div className="review-tabs"><button aria-pressed="true" disabled>Успеваемость</button>
        <button onClick={attendance}>Посещаемость</button></div>
      <select aria-label="Курс" disabled={!course} value={course?.id ?? ''} onChange={e => selectCourse(Number(e.target.value))}>
        {!course && <option value="">Нет курсов</option>}
        {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <button className="tj-group" onClick={changeGroup}>{groupCode}</button>
      <select aria-label="Семестр" disabled={terms.length < 2} value={course?.termCode ?? ''}
        onChange={e => selectCourse(courses.find(c => (c.termCode ?? '') === e.target.value)?.id)}>
        {terms.map(term => <option key={term} value={term}>{termName(term)}</option>)}
      </select>
    </section>
    <section className="teacher-card tj-help"><h2>Обозначения</h2>
      <p>ЛР — лабораторная работа. Для теста учитывается лучшая попытка.</p>
      <details>
        <summary>Правила оценивания</summary>
        <p>Откройте работу студента для проверки. Укажите баллы в пределах максимума задания либо выберите «Зачёт» или «Незачёт».</p>
        {data.map(({ task }) => <p key={task.id}>{task.title} · {task.details?.maximum != null ? 'до ' + task.details.maximum + ' баллов' : 'максимум не задан'}</p>)}
        <p>Статус сдачи и оценка изменяются отдельно. Итог за семестр преподаватель публикует вручную.</p>
      </details>
      <button className="tc-secondary" aria-pressed={debts} onClick={() => filter(!debts)}>{debts ? 'Показать всех' : 'Статусы и задолженности'}</button>
    </section></aside>
    <section className="teacher-card teacher-journal">
      <h2>{groupCode} · {roster.length} чел.</h2>
      <input type="search" placeholder="Найти студента" aria-label="Найти студента" value={query} onChange={e => search(e.target.value)} />
      {!quizzes && !api.error ? <p>Загрузка…</p> : !data.length && !tests.length ? <p>Нет опубликованных заданий и тестов</p> :
        !students.length ? <p>Студенты не найдены</p> : <>
        <p>— срок не истёк · НС — не сдано · … на проверке</p>
        <div className="journal-scroll"><table>
          <thead><tr><th>Студент</th>{data.map(({ task }) => <th key={task.id} title={task.title}>{task.title.replace(/^Лабораторная (работа )?№\s*/i, 'ЛР ')}</th>)}
            {tests.map(q => <th key={q.id}>{q.title}</th>)}</tr></thead>
          <tbody>{students.map(m => <tr key={m.userId}>
            <th scope="row"><button onClick={() => showProfile(m.userId)}>{m.firstName} {m.lastName}</button></th>
            {data.map(({ task, label }) => <td key={task.id}><button onClick={() => open(task, m.userId)}>{label(m.userId)}</button></td>)}
            {tests.map(q => <td key={q.id}><button onClick={() => { showProfile(m.userId); showAttempts(q.id); }}>{bestScore(q,m.userId) ?? '—'}</button></td>)}
          </tr>)}</tbody>
        </table></div>
      </>}
    </section>
    <div className="tj-actions"><button className="tc-secondary" onClick={() => selectTab('Тесты')}>Тесты</button>
      <button className="tc-secondary" onClick={() => selectTab('Итоги')}>Итоги</button></div>
  </div>;
}
