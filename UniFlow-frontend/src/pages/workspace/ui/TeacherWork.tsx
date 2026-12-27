import { RowArrow } from '../../../shared/ui/RowArrow';
import { freshness } from '../model/queryCache';
import { createAssignmentGrade, listAssignmentSubmissions, listAssignmentGradesForTeacher, getSubmissionFile, reviewSubmission } from '../../../shared/api/academic.generated';
import { useState, type FormEvent } from 'react';
import { validSubmissionUrl, assignmentPath, dateTime, useData, useCachedData, type Api, type Assignment, type Member } from '../model/learning';
import { states } from './Learning';

export function TeacherWork({ api, task, student, studentId, groupCode, onBack }: {
  api: Api; task: Assignment; student?: Member; studentId: number; groupCode: string; onBack: () => void;
}) {
  const path = assignmentPath(task.id);
  const submissions = useData(api, path, signal => listAssignmentSubmissions({ assignmentId: task.id }, api.token, signal));
  const grades = useCachedData(api, 'teacher-grades:' + path, freshness.progress, signal => listAssignmentGradesForTeacher({ assignmentId: task.id }, api.token, signal));
  const submission = submissions?.filter(item => item.userId === studentId).sort((a, b) => b.attemptNumber - a.attemptNumber)[0];
  const grade = grades?.filter(item => item.userId === studentId).sort((a, b) => b.id - a.id)[0];
  const [mode, setMode] = useState<'details' | 'grade' | 'return'>('details');
  const [passFail, setPassFail] = useState(false);
  const [outcome, setOutcome] = useState<'passed' | 'failed'>();
  const maximum = task.details?.maximum ?? 100;
  const [score, setScore] = useState('');
  const [comment, setComment] = useState('');
  const [failed, setFailed] = useState('');
  const [revisionDate, setRevisionDate] = useState('');
  const [feedback, setFeedback] = useState('');
  const studentName = student ? `${student.firstName} ${student.lastName}` : `Студент №${studentId}`;
  async function submitGrade(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailed('');
    if (passFail && !outcome) return setFailed('Выберите результат зачёта.');
    const saved = await api.run(() => createAssignmentGrade({ assignmentId: task.id, body: {
      userId: studentId,
      ...(passFail ? { resultType: 'pass_fail' as const, outcome } : { resultType: 'score' as const, score: Number(score) }),
      comment: comment || undefined,
    } }, api.token), 'Оценка сохранена');
    if (saved) { setMode('details'); setScore(''); setComment(''); setPassFail(false); setOutcome(undefined); }
    else setFailed('Не удалось сохранить оценку. Попробуйте ещё раз.');
  }
  async function setStatus(state: 'returned' | 'accepted' | 'rejected') {
    if (!submission) return;
    setFailed('');
    const revisionDueAt = state === 'returned' && revisionDate
      ? new Date(revisionDate + ':00+03:00').toISOString() : undefined;
    if (revisionDueAt && Date.parse(revisionDueAt) <= Date.now()) {
      setFailed('Выберите будущий срок доработки.');
      return;
    }
    const saved = await api.run(() => reviewSubmission({
      submissionId: submission.id,
      body: { state, feedback: state === 'returned' ? feedback.trim() : undefined, revisionDueAt },
    }, api.token), 'Статус сдачи изменён');
    if (saved) setMode('details');
    else setFailed('Не удалось изменить статус. Попробуйте ещё раз.');
  }
  async function loadFile(fileIndex: number) {
    if (!submission) return;
    setFailed('');
    const ok = await api.run(async () => {
      const { url } = await getSubmissionFile({ submissionId: submission.id, fileIndex }, api.token);
      if (!validSubmissionUrl(url)) throw new Error('Некорректная ссылка');
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    }, '', false);
    if (!ok) setFailed('Не удалось получить ссылку на файл. Попробуйте ещё раз.');
  }
  const back = () => { if (mode !== 'details') { setFailed(''); setMode('details'); } else onBack(); };
  return <div className="teacher-work-detail">
    <header className="teacher-work-detail__header"><button type="button" className="teacher-back" onClick={back}>← Назад</button><h2>{mode === 'grade' ? 'Оценивание' : mode === 'return' ? 'Возврат на доработку' : 'Работа студента'}</h2></header>
    {!submissions || !grades ? <section className="teacher-card">{api.error ? 'Не удалось загрузить работу.' : 'Загрузка работы…'}</section> : !submission ? <section className="teacher-card">Сдача не найдена.</section> : <>
      <section className="teacher-card teacher-work-detail__summary"><div><h2>{studentName}</h2><span className="teacher-work-detail__status">{states[submission.state] || submission.state}</span></div><p>{task.courseName} · {groupCode} · {dateTime(submission.submittedAt)}</p><h3>{task.title}</h3>
        {mode === 'details' && <><h3>Отправленные файлы</h3>
          {[submission, ...submission.attachments].map((item, index) =>
            <button type="button" className="teacher-work-detail__file" disabled={api.busy}
              key={index} onClick={() => loadFile(index)}><span>{item.fileName}</span><RowArrow /></button>)}
          {submission.comment && <p>Комментарий студента · {submission.comment}</p>}
          <small>Сдача №{submission.attemptNumber} · Номер меняется при повторной отправке</small></>}
      </section>
      {mode === 'grade' ? <form className="teacher-card teacher-work-detail__form" onSubmit={submitGrade}><h2>Оценка</h2>
        <label>Тип оценки
          <select value={passFail ? 'pass_fail' : 'score'} onChange={event => setPassFail(event.target.value === 'pass_fail')}>
            <option value="score">Баллы</option>
            <option value="pass_fail">Зачёт или незачёт</option>
          </select>
        </label>
        {passFail ? <fieldset>
          <legend>Результат</legend>
          <label><input required name="outcome" type="radio" checked={outcome === 'passed'} onChange={() => setOutcome('passed')} /> Зачёт</label>
          <label><input required name="outcome" type="radio" checked={outcome === 'failed'} onChange={() => setOutcome('failed')} /> Незачёт</label>
        </fieldset> : <label>Баллы (от 0 до {maximum})<input type="number" min="0" max={maximum} step="0.01" required value={score} onChange={event => setScore(event.target.value)} /></label>}
        <label>Комментарий студенту<textarea maxLength={20000} value={comment} onChange={event => setComment(event.target.value)} /></label>{failed && <p role="alert">{failed}</p>}<button className="teacher-work-detail__primary" disabled={api.busy}>Подтвердить оценку</button><button type="button" className="teacher-work-detail__secondary" onClick={back}>Отмена</button></form>
      : mode === 'return' ? <section className="teacher-card teacher-work-detail__form"><h2>Вернуть на доработку?</h2><p>Статус сдачи изменится на «На доработке».</p>
        <label>Комментарий студенту<textarea maxLength={2000} value={feedback} onChange={event => setFeedback(event.target.value)} /></label>
        {task.allowResubmission && <label>Срок повторной сдачи по Кирову<input type="datetime-local" value={revisionDate} onChange={event => setRevisionDate(event.target.value)} /></label>}
        {failed && <p role="alert">{failed}</p>}<button className="teacher-work-detail__primary" disabled={api.busy} onClick={() => void setStatus('returned')}>Вернуть на доработку</button><button className="teacher-work-detail__secondary" onClick={back}>Отмена</button></section>
      : <><section className="teacher-card teacher-work-detail__form"><h2>Решение</h2><p>Срок сдачи · {dateTime(task.dueAt)}</p>{grade && <p>Оценка · {grade.score ?? (grade.outcome === 'passed' ? 'Зачёт' : 'Незачёт')}{grade.comment && ` · ${grade.comment}`}</p>}{failed && <p role="alert">{failed}</p>}<button className="teacher-work-detail__primary" disabled={api.busy} onClick={() => setMode('grade')}>Выставить оценку</button>{submission.state !== 'returned' && <button className="teacher-work-detail__secondary" disabled={api.busy} onClick={() => setMode('return')}>Вернуть на доработку</button>}{submission.state !== 'accepted' && <button className="teacher-work-detail__secondary" disabled={api.busy} onClick={() => void setStatus('accepted')}>Принять работу</button>}{submission.state !== 'rejected' && <button className="teacher-work-detail__secondary" disabled={api.busy} onClick={() => void setStatus('rejected')}>Отклонить работу</button>}</section><section className="teacher-card"><h2>Описание задания</h2><p className="teacher-work-detail__instructions">{task.instructions}</p></section></>}
    </>}
  </div>;
}
