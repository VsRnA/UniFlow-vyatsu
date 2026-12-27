import { useState } from 'react';
import { Clock, Paperclip, Trash2 } from 'lucide-react';
import { Artwork } from '../../../shared/ui/Artwork';
import { academic, assignmentPath, dateTime, useData, type Api, type Assignment, type Grade, type Submission, type Variant } from '../model/learning';
import { Appeal, type Thread } from './Portal';
import './student-assignment.css';

const labels: Record<string, string> = { submitted: 'На проверке', accepted: 'Принято', rejected: 'Отклонено', returned: 'На доработку', expired: 'Срок истёк', pending: 'Ожидает отправки' };

export function StudentAssignment({ api, task, portalBase }: { api: Api; task: Assignment; portalBase?: string }) {
  const path = assignmentPath(task.id);
  const variants = useData(api, path, (signal) => api.get<Variant[]>(path + '/variants', signal));
  const submissions = useData(api, path, (signal) => api.get<Submission[]>(path + '/submissions/me', signal));
  const grades = useData(api, path, (signal) => api.get<Grade[]>(path + '/grades/me', signal));
  const threadsPath = portalBase && grades?.length ? portalBase + 'threads' : '';
  const threads = useData(api, threadsPath, (signal) => api.get<Thread[]>(threadsPath, signal));
  const [file, setFile] = useState<File>();
  const [fileError, setFileError] = useState('');
  const [resubmitting, setResubmitting] = useState(false);
  const [variantOpen, setVariantOpen] = useState(false);
  const [draftVariant, setDraftVariant] = useState<number>();
  const [variantFailed, setVariantFailed] = useState(false);
  const [link, setLink] = useState<{ id: number; url: string }>();
  const latest = submissions?.reduce<Submission | undefined>((a, b) => !a || b.attemptNumber > a.attemptNumber ? b : a, undefined);
  const expired = Date.parse(task.dueAt) <= Date.now();
  const selected = variants?.find((item) => item.selectedByMe);
  const canSubmit = submissions && (!submissions.length || task.allowResubmission) && !expired;
  const artwork = /лаборатор/i.test(task.title) ? 'laboratory' : /эссе/i.test(task.title) ? 'essay' : 'practice';

  function requestFile(id: number) {
    return api.run(async () => {
      const { url } = await api.get<{ url: string }>(academic + '/submissions/' + id + '/file');
      if (url !== '/favt-lab-3.txt' && !/^https?:\/\//i.test(url)) throw Error('Некорректная ссылка');
      setLink({ id, url });
    }, '', false);
  }

  function chooseFile(next?: File) {
    if (next && (!/\.(pdf|docx)$/i.test(next.name) || next.size > 10 * 1024 * 1024)) {
      setFileError('Выберите PDF или DOCX размером до 10 МБ.');
      setFile(undefined);
      return;
    }
    setFileError('');
    setFile(next);
  }

  return <div className="student-assignment">
    <section className="student-assignment__overview">
      <div className="student-assignment__title"><div>{task.courseName && <p className="student-assignment__course">{task.courseName}</p>}<h2>{task.title}</h2></div><span className="student-assignment__art"><Artwork name={artwork} /></span></div>
      <div className="student-assignment__meta"><Clock size={20} /><span>Срок сдачи</span><strong>{dateTime(task.dueAt)}</strong></div>
    </section>
    <div className={`student-assignment__columns${file || latest ? ' is-ready' : ''}`}><div className="student-assignment__main">
      <section className="student-assignment__card"><h2>Описание задания</h2><p className="student-assignment__instructions">{task.instructions || 'Описание отсутствует.'}</p></section>
      {variants && variants.length > 0 && <section className="student-assignment__card"><h2>Вариант задания</h2><p>{selected ? `Выбран: ${selected.label}` : 'Выберите вариант задания.'}</p><button className="student-assignment__secondary" onClick={() => { setDraftVariant(selected?.id); setVariantFailed(false); setVariantOpen(true); }} disabled={api.busy}>{selected ? 'Посмотреть варианты' : 'Выбрать вариант'}</button></section>}
    </div><div className="student-assignment__side">
      <section className="student-assignment__card"><div className="student-assignment__heading"><h2>Моя работа</h2><span>{file ? 'Не отправлена' : latest ? labels[latest.state] || latest.state : expired ? 'Срок истёк' : 'К сдаче'}</span></div>
        {!submissions ? <p>{api.error ? 'Не удалось загрузить сдачи.' : 'Загрузка…'}</p> : <>
          {latest && <><p>Отправлено {dateTime(latest.submittedAt)}</p>{latest.state === 'submitted' && <p className="student-assignment__sent">Работа отправлена. Ожидайте результата проверки.</p>}{selected && <p>Вариант: {selected.label}</p>}<div className="student-assignment__submission"><strong>{latest.fileName}</strong><small>Попытка {latest.attemptNumber}</small>{link?.id === latest.id ? <a href={link.url} target="_blank" rel="noreferrer">Скачать файл</a> : <button className="student-assignment__link" disabled={api.busy} onClick={() => requestFile(latest.id)}>Получить ссылку на файл</button>}</div></>}
          {latest && canSubmit && !resubmitting && <button className="student-assignment__secondary" onClick={() => setResubmitting(true)}>Отправить новую версию</button>}
          {canSubmit && (!latest || resubmitting) && <form onSubmit={async (event) => { event.preventDefault(); if (!file) return; const data = new FormData(); data.append('file', file); if (await api.save(path + '/submissions', data)) { setFile(undefined); setResubmitting(false); } }}>
            <p>{file ? 'Файл прикреплён, но работа ещё не отправлена.' : latest ? 'Прикрепите работу для повторной сдачи.' : 'Прикрепите выполненную работу.'}</p>
            {file ? <div className="student-assignment__file"><Paperclip size={20} /><span>{file.name}<small>{file.size < 1024 * 1024 ? `${Math.max(1, Math.ceil(file.size / 1024))} КБ` : `${(file.size / 1024 / 1024).toFixed(2)} МБ`}</small></span><button type="button" aria-label="Удалить файл" onClick={() => chooseFile()}><Trash2 size={18} /></button></div> : <label className="student-assignment__upload"><Paperclip size={24} /><strong>Прикрепить файл</strong><small>PDF или DOCX · до 10 МБ</small><input type="file" accept=".pdf,.docx" onChange={(event) => { chooseFile(event.target.files?.[0]); event.target.value = ''; }} /></label>}
            {fileError && <p role="alert" className="student-assignment__error">{fileError}</p>}
            <button className="student-assignment__submit" disabled={!file || api.busy}>{api.busy ? 'Отправка…' : 'Сдать работу'}</button>
            {latest && <button className="student-assignment__link" type="button" disabled={api.busy} onClick={() => { chooseFile(); setResubmitting(false); }}>Отменить повторную сдачу</button>}
          </form>}
          {expired && !latest && <p>Срок сдачи истёк.</p>}
        </>}
      </section>
      {submissions && submissions.length > 1 && <section className="student-assignment__card"><h2>История сдач</h2>{submissions.filter((item) => item.id !== latest?.id).map((item) => <div className="student-assignment__submission" key={item.id}><strong>{item.fileName}</strong><small>Попытка {item.attemptNumber} · {dateTime(item.submittedAt)} · {labels[item.state] || item.state}</small>{link?.id === item.id ? <a href={link.url} target="_blank" rel="noreferrer">Скачать файл</a> : <button className="student-assignment__link" disabled={api.busy} onClick={() => requestFile(item.id)}>Получить ссылку на файл</button>}</div>)}</section>}
      {grades?.map((grade) => <section className="student-assignment__card" key={grade.id}><h2>Оценка</h2><p><strong>{grade.score ?? (grade.outcome === 'passed' ? 'Зачёт' : grade.outcome === 'failed' ? 'Незачёт' : 'Результат не указан')}</strong></p>{grade.comment && <p>{grade.comment}</p>}{portalBase && threads && <Appeal thread={threads.find((thread) => thread.gradeId === grade.id)} api={api} base={portalBase} assignmentId={task.id} gradeId={grade.id} />}</section>)}
    </div></div>
    {variantOpen && <div className="student-assignment__overlay" onClick={() => setVariantOpen(false)}><div className="student-assignment__dialog" role="dialog" aria-modal="true" aria-labelledby="variant-title" onKeyDown={(event) => { if (event.key === 'Escape') setVariantOpen(false); }} onClick={(event) => event.stopPropagation()}><div className="student-assignment__heading"><h2 id="variant-title">Выберите вариант</h2><button autoFocus aria-label="Закрыть" onClick={() => setVariantOpen(false)}>×</button></div><p>Выберите один из доступных вариантов задания.</p>{variantFailed && api.error && <p role="alert" className="student-assignment__error">{api.error}</p>}{variants?.map((variant) => <label className={`student-assignment__variant${draftVariant === variant.id ? ' is-selected' : ''}`} key={variant.id}><span>{variant.label}<small>{variant.capacity - variant.selectedCount} свободных мест</small></span><input type="radio" name="variant" checked={draftVariant === variant.id} disabled={api.busy || (!variant.selectedByMe && variant.selectedCount >= variant.capacity)} onChange={() => setDraftVariant(variant.id)} /></label>)}<button className="student-assignment__submit" disabled={api.busy || !draftVariant || draftVariant === selected?.id} onClick={async () => { if (await api.save(path + '/variant-selection', { variantId: draftVariant }, 'POST', 'Вариант выбран')) setVariantOpen(false); else setVariantFailed(true); }}>Подтвердить вариант</button></div></div>}
  </div>;
}
