import { RowArrow } from '../../../shared/ui/RowArrow';
import { freshness } from '../model/queryCache';
import { openDialog } from './openDialog';
import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/client';
import { Artwork } from '../../../shared/ui/Artwork';
import {
  portalConfirmGrade, portalListConfirmations, portalListThreads,
  getSubmissionFile, listAssignmentVariantsForMember, listMyAssignmentGrades,
  listMyAssignmentSubmissions, selectAssignmentVariant, submitAssignment,
} from '../../../shared/api/academic.generated';
import { validSubmissionUrl, assignmentPath, useCachedData, useData, type Api, type Assignment, type Submission, type Variant } from '../model/learning';
import type { AppealContext } from './SupportForm';
import './student-assignment.css';

function icon(name: string, size = 24) {
  return <img alt="" width={size} height={size} src={`/design-system/assignment/${name}.svg`} />;
}

function date(value: string, long = false) {
  const format = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: long ? 'long' : 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Kirov',
  });
  const parts = Object.fromEntries(format.formatToParts(new Date(value)).map(part => [part.type, part.value]));
  return `${parts.day} ${parts.month}, ${parts.hour}:${parts.minute}`;
}

function fileInfo(name: string, bytes: number) {
  const size = bytes < 1048576 ? Math.ceil(bytes / 1024) + ' КБ'
    : (bytes / 1048576).toLocaleString('ru', { maximumFractionDigits: 1 }) + ' МБ';
  return name.split('.').pop()?.toUpperCase() + ' · ' + size;
}

function VariantName({ variant }: { variant: Variant }) {
  const [name, description] = variant.label.split(' · ', 2);
  return <>{name}{description && <small>{description}</small>}</>;
}

function places(count: number) {
  if (!count) return 'Нет свободных мест';
  const unit = new Intl.PluralRules('ru').select(count);
  return count + (unit === 'one' ? ' свободное место' : unit === 'few' ? ' свободных места' : ' свободных мест');
}

function VariantPicker({ variants, api, assignmentId }: { variants: Variant[]; api: Api; assignmentId: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [refreshed, setRefreshed] = useState<Variant[]>();
  const [occupied, setOccupied] = useState<number[]>([]);
  const options = refreshed ?? variants;
  const current = options.find(item => item.selectedByMe);
  const [choice, choose] = useState<Variant | undefined>(current);
  const open = () => openDialog(dialog.current);
  async function confirm() {
    if (!choice || choice.id === current?.id || occupied.includes(choice.id)) return;
    await api.run(async () => {
      try {
        await selectAssignmentVariant({ assignmentId, body: { variantId: choice.id } }, api.token);
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 409) throw error;
        choose(undefined);
        // Заблокировать конфликтный вариант даже при сбое повторной загрузки.
        setOccupied(ids => [...ids, choice.id]);
        setRefreshed(await listAssignmentVariantsForMember({ assignmentId }, api.token));
        throw error;
      }
    });
  }
  return <>
    {current ? <button className="work-box selected-variant" disabled={api.busy} onClick={open} aria-label={'Изменить вариант. ' + current.label}>
      <strong><VariantName variant={current} /></strong>
    </button> : <>
    <p>Сначала выберите вариант задания.</p>
    <h3>Вариант задания</h3>
    <button className="work-option" onClick={open} disabled={api.busy}>
      <span>Вариант не выбран<small>Выберите из доступных вариантов</small></span><i />
    </button>
    <button className="work-action" onClick={open} disabled={api.busy}>Выбрать вариант</button>
    <small className="work-hint">После выбора можно прикрепить файлы.</small></>}
    <dialog ref={dialog} aria-labelledby="variant-title" onClick={e => {
      if (e.target === e.currentTarget) dialog.current?.close();
    }}>
      <div className="work-card">
        <div className="work-line"><h2 id="variant-title">Выберите вариант</h2>
          <button aria-label="Закрыть" onClick={() => dialog.current?.close()}>{icon('close')}</button>
        </div>
        <p>Выберите один из доступных вариантов задания.</p>
        {options.map(variant => {
          const left = occupied.includes(variant.id) ? 0 : Math.max(0, variant.capacity - variant.selectedCount);
          const checked = variant.id === choice?.id;
          return <button className="work-option" key={variant.id} aria-pressed={checked}
            disabled={(!left && !variant.selectedByMe) || api.busy} onClick={() => choose(variant)}>
            <span><VariantName variant={variant} /><small>{places(left)}</small></span>
            {checked ? icon('radio', 22) : <i />}
          </button>;
        })}
        {api.error && <p role="alert">{api.error}</p>}
        <button className="work-action" disabled={!choice || choice.id === current?.id || api.busy} onClick={confirm}>
          {choice ? 'Подтвердить ' + choice.label.split(' · ')[0].toLocaleLowerCase('ru') : 'Подтвердить вариант'}
        </button>
      </div>
    </dialog>
  </>;
}

function SentFiles({ submission, api }: { submission: Submission; api: Api }) {
  return <div className="work-files">
    {[submission, ...submission.attachments].map((file, fileIndex) =>
      <button className="work-file" key={fileIndex} disabled={api.busy} onClick={() => api.run(async () => {
        const { url } = await getSubmissionFile({ submissionId: submission.id, fileIndex }, api.token);
        if (!validSubmissionUrl(url)) throw Error('Некорректная ссылка');
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.click();
      }, '', false)}>
        {icon('work-note')}<span>{file.fileName}<small>{fileInfo(file.fileName, file.fileSize)}</small></span><RowArrow />
      </button>)}
  </div>;
}

export function StudentAssignment({ api, task, groupId, onAppeal }: { api: Api; task: Assignment; groupId: number; onAppeal: (context: AppealContext) => void }) {
  const path = assignmentPath(task.id);
  const input = { assignmentId: task.id };
  const variants = useData(api, path, signal => listAssignmentVariantsForMember(input, api.token, signal));
  const submissions = useData(api, path, signal => listMyAssignmentSubmissions(input, api.token, signal));
  const grades = useCachedData(api, 'grades:' + path, freshness.progress, signal => listMyAssignmentGrades(input, api.token, signal));
  const threads = useData(api, grades?.length ? 'threads/' + groupId : '', signal => portalListThreads({ groupId }, api.token, signal));
  const confirmations = useData(api, grades?.length ? 'confirmations/' + groupId : '', signal => portalListConfirmations({ groupId }, api.token, signal));
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [editing, setEditing] = useState(false);
  const [now, setNow] = useState(Date.now);
  const latest = submissions?.[0];
  const returned = latest?.state === 'returned';
  const deadline = returned && latest.revisionDueAt ? latest.revisionDueAt : task.dueAt;
  useEffect(() => {
    if (Date.parse(deadline) <= now) return;
    const timer = window.setTimeout(() => setNow(Date.now()), Math.min(2147483647, Math.max(0, Date.parse(deadline) - now)));
    return () => clearTimeout(timer);
  }, [deadline, now]);
  const expired = Date.parse(deadline) <= now || task.state !== 'published';
  const selected = variants?.find(item => item.selectedByMe);
  const needsVariant = !!variants?.length && !selected && !latest && !expired;
  const grade = grades?.find(item => !latest || Date.parse(item.createdAt) >= Date.parse(latest.submittedAt));
  const graded = !returned && (grade || latest?.state === 'accepted');
  const canEdit = !expired && !needsVariant && (!latest || task.allowResubmission);
  const form = canEdit && (!latest ? !grade : editing);
  const status = returned ? 'На доработку' : form && files.length ? 'Не отправлена' : form ? 'К сдаче'
    : graded ? 'Проверено' : latest?.state === 'rejected' ? 'Отклонено' : latest ? 'На проверке' : expired ? 'Срок истёк' : 'К сдаче';
  const details = task.details;
  const feedback = latest?.feedback || grade?.comment;
  const reviewed = returned ? latest.reviewedAt : grade?.createdAt || latest?.reviewedAt;
  const artwork = task.assignmentType === 'lab' || /лаборатор/i.test(task.title) ? 'laboratory' : /эссе/i.test(task.title) ? 'essay' : 'practice';

  function attach(list: FileList | null) {
    if (!list?.length || api.busy) return;
    const next = [...files, ...list];
    if (next.length > 5 || next.some(file => !file.size || !/\.(pdf|docx|sql)$/i.test(file.name))
        || next.reduce((sum, file) => sum + file.size, 0) > 10485760) {
      setError('Выберите до пяти непустых файлов PDF, DOCX или SQL общим размером до 10 МБ.');
      return;
    }
    setError('');
    setFiles(next);
  }

  const revision = canEdit && latest && !editing && <>
    {returned && <strong className="work-warning">Повторная сдача до {date(deadline)}</strong>}
    <button className={returned ? 'work-action' : 'work-action secondary'} disabled={api.busy}
      onClick={() => setEditing(true)}>{returned ? 'Доработать работу' : 'Отправить новую версию'}</button>
  </>;
  const variant = selected && <div className="work-box"><strong><VariantName variant={selected} /></strong></div>;
  const review = feedback && <div className="work-box">
    <strong>Комментарий преподавателя</strong><div>{feedback}</div>
    <small>{[details?.teacher, reviewed && date(reviewed)].filter(Boolean).join(' · ')}</small>
  </div>;
  const [intro, ...steps] = task.instructions.split(/\n\n+/);

  return <div className="student-assignment">
    <section className="work-card work-overview">
      <div className="work-line"><div className="work-title">
        {task.courseName && <strong>{task.courseName}</strong>}<h2>{task.title}</h2>
        {details?.topic && <p>{details.topic}</p>}
      </div><span className="work-art"><Artwork name={artwork} /></span></div>
      <div className="work-meta">
        <div>{icon('clock', 20)}<p>Срок сдачи</p><strong>{date(task.dueAt)}</strong></div>
        {details?.maximum != null && <div>{icon('award', 20)}<p>Максимальный балл</p><strong>{details.maximum} баллов</strong></div>}
        {details?.teacher && <div>{icon('profile', 20)}<p>Преподаватель</p><strong>{details.teacher}</strong></div>}
      </div>
    </section>
    <div className={'work-columns' + (variants?.length || latest || expired || files.length ? ' priority' : '')}>
      <div className="work-stack">
        <section className="work-card compact">
          <h2>Описание задания</h2><div>{intro || 'Описание отсутствует.'}</div>
          {steps.map((step, index) => <div key={index}>{step}</div>)}
          {details?.criteria && <><h3>Критерии оценивания</h3><p>{details.criteria}</p></>}
        </section>
        {!!details?.materials?.length && <section className="work-card work-materials">
          <h2>Материалы к заданию</h2>
          {details.materials.map(item => <a key={item.url} className="work-file" href={item.url} download>
            <i>{icon('work-note')}</i><span>{item.title}<small>{fileInfo(item.url, item.size)}</small></span><RowArrow />
          </a>)}
        </section>}
      </div>
      <div className="work-stack">
        <section className={'work-card' + (files.length || editing ? ' compact' : '')}>
          <div className="work-line"><h2>Моя работа</h2><small className="work-status" data-status={status}>{status}</small></div>
          {!submissions || !variants || !grades ? <p>{api.error || 'Загрузка…'}</p> : needsVariant ?
            <VariantPicker variants={variants} api={api} assignmentId={task.id} /> :
            expired && !latest && !grade ? <>
              <p role="alert">Срок сдачи закончился {date(task.dueAt).replace(', ', ' в ')}. Работа не отправлена.</p>
              <div className="work-box"><strong>Приём работ закрыт</strong><p>Если преподаватель разрешит позднюю сдачу, здесь появится форма отправки.</p></div>
            </> : form ? <>
              {latest ? <>{review}<div className="work-box">
                <strong>Предыдущая версия · {date(latest.submittedAt)}</strong>
                <small>{[latest, ...latest.attachments].map(item => item.fileName).join(' · ')}</small>
                <small className="work-warning">Повторная сдача до {date(deadline)}</small>
                {selected && <small>{selected.label}</small>}
              </div></> : <>
                <p>{files.length ? 'Файлы прикреплены, но работа ещё не отправлена.' : (selected ? 'Вариант выбран. ' : '') + 'Прикрепите выполненную работу.'}</p>
                {selected && variants && <VariantPicker variants={variants} api={api} assignmentId={task.id} />}
              </>}
              <form onSubmit={event => {
                event.preventDefault();
                if (files.length && !error) void api.run(() => submitAssignment({ ...input, body: { file: files, comment } }, api.token));
              }} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); attach(event.dataTransfer.files); }}>
                {files.map((file, index) => <div className="work-file work-draft" key={index}>
                  {icon('work-note')}<span>{file.name}<small>{fileInfo(file.name, file.size)}</small></span>
                  <button type="button" disabled={api.busy} aria-label={'Удалить ' + file.name}
                    onClick={() => { setFiles(files.filter((_, i) => i !== index)); setError(''); }}>{icon('close', 20)}</button>
                </div>)}
                <label className={files.length ? 'work-add' : 'work-upload'}>
                  {files.length ? 'Добавить файл' : <>{icon('clip', 28)}Прикрепить файлы
                    <small className="work-desktop">Выберите файлы или перетащите их сюда</small>
                    <small className="work-mobile">Выберите файлы для отправки преподавателю</small></>}
                  <input type="file" multiple accept=".pdf,.docx,.sql" disabled={api.busy}
                    onChange={event => { attach(event.target.files); event.target.value = ''; }} />
                </label>
                {error && <p role="alert">{error}</p>}
                <label className="work-comment">Комментарий<textarea maxLength={2000} disabled={api.busy}
                  placeholder="Комментарий преподавателю (необязательно)" value={comment} onChange={event => setComment(event.target.value)} /></label>
                <button className="work-action" disabled={!files.length || !!error || api.busy}>{api.busy ? 'Отправка…' : latest ? 'Отправить новую версию' : 'Сдать работу'}</button>
                {latest && <button type="button" disabled={api.busy} onClick={() => {
                  setFiles([]); setEditing(false); setComment(''); setError('');
                }}>Отменить повторную сдачу</button>}
              </form>
            </> : <>
              {returned ? <p>Преподаватель вернул работу</p> : graded ? <>
                {reviewed && <p>Проверено {date(reviewed, true)}</p>}
                {grade && <div className="work-box work-success"><strong>Результат проверки</strong>
                  <div className="work-score">{grade.score ?? (grade.outcome === 'passed' ? 'Зачёт' : 'Незачёт')}
                    {grade.score != null && details?.maximum != null && <p>/ {details.maximum} баллов</p>}</div>
                </div>}
              </> : latest && <><p>Отправлено {date(latest.submittedAt, true)}</p>
                {latest.state === 'submitted' && <div className="work-box work-success"><strong>Работа успешно отправлена</strong><small>Ожидайте результата проверки.</small></div>}
              </>}
              {review}{returned && revision}{variant}
              {latest && <><h3>Отправленные файлы</h3><SentFiles submission={latest} api={api} />
                {latest.comment && <><strong>Комментарий</strong><p>{latest.comment}</p></>}</>}
              {!returned && revision}
            </>}
        </section>
        {submissions && submissions.length > 1 && <section className="work-card"><h2>История сдач</h2>
          {submissions.slice(1).map(item => <details key={item.id}><summary>Попытка {item.attemptNumber} · {date(item.submittedAt)}</summary>
            <SentFiles submission={item} api={api} /><p>{item.comment}</p>{item.feedback}</details>)}
        </section>}
        {grades?.map(item => <section className="work-card" key={item.id}>
          {item !== grade && <><h3>Оценка · {date(item.createdAt)}</h3><strong>{item.score ?? (item.outcome === 'passed' ? 'Зачёт' : 'Незачёт')}</strong><p>{item.comment}</p></>}
          {threads && confirmations && (confirmations.includes(item.id) ? <div className="work-box work-success">
            <strong>Результат подтверждён</strong><h3>Согласие сохранено</h3>
            <p>Вы подтвердили, что согласны с результатом проверки.</p>
          </div> : threads.some(thread => thread.gradeId === item.id) ? <p>Апелляция зарегистрирована. Ответ появится в разделе «Обращения».</p> : <>
            <button className="sp-primary" disabled={api.busy} onClick={() => void api.run(() =>
              portalConfirmGrade({ groupId, body: { assignmentId: task.id, gradeId: item.id } }, api.token))}>Согласна</button>
            <button className="sp-secondary" disabled={api.busy} onClick={() => onAppeal({
              assignmentId: task.id, gradeId: item.id, title: task.title,
              result: [task.courseName, item.score == null ? (item.outcome === 'passed' ? 'Зачёт' : 'Незачёт')
                : item.score + (details?.maximum != null ? ' из ' + details.maximum + ' баллов' : ' баллов')].filter(Boolean).join(' · '),
            })}>Не согласна</button>
          </>)}
        </section>)}
      </div>
    </div>
  </div>;
}
