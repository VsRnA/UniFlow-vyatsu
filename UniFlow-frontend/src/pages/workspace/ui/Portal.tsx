import { portalListQuizzes, portalPublishQuiz, portalStartQuiz, type Quiz, type Thread } from '../../../shared/api/academic.generated';
import { shiftDay, universityTime } from '../model/calendar';
import './inbox.css';
import { useEffect, useRef, useState } from 'react';
import { useData, dateTime, type Api, type Course, type Member } from '../model/learning';
import { apiRequest } from '../../../shared/api';
import './portal.css';

export type Notification = { id: number; body: string; createdAt: string; readAt: string | null };
type Result = { id: number; userId: number; subject: string; mark: number; term: string };
export type { Thread } from '../../../shared/api/academic.generated';
type Props = {
  api: Api;
  base: string;
  teacher: boolean;
  userId: number;
  members?: Member[];
  courses?: Course[];
  onTestActiveChange?: (active: boolean) => void;
};
const states = { open: 'Открыто', closed: 'Закрыто', accepted: 'Удовлетворена', rejected: 'Отклонена' };
const person = (members: Member[] | undefined, id: number) => {
  const m = members?.find((m) => m.userId === id);
  return m ? m.lastName + ' ' + m.firstName : '№' + id;
};

type InboxProps = {
  api: Api;
  base: string;
  items?: Notification[];
  close?: () => void;
  settings?: () => void;
};

export function InboxDialog({ mobile, close, ...props }: InboxProps & { mobile: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (mobile) dialog.show();
    else dialog.showModal();
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('keydown', escape);
      dialog.close();
    };
  }, [mobile]);
  return <dialog className="uf-inbox-dialog" ref={ref} aria-label="Уведомления"
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <Notifications {...props} close={close} />
  </dialog>;
}

export function Notifications({ api, base, items, close, settings }: InboxProps) {
  const [unreadOnly, filterUnread] = useState(false);
  const unread = items?.filter(item => !item.readAt) ?? [];
  const today = universityTime(new Date()).day;
  const yesterday = shiftDay(today, -1);
  const groups = new Map<string, Notification[]>();
  for (const item of unreadOnly ? unread : items ?? []) {
    const { day } = universityTime(new Date(item.createdAt));
    if (!groups.has(day)) groups.set(day, []);
    groups.get(day)!.push(item);
  }
  async function readAll() {
    await api.run(async () => {
      try {
        for (const { id } of unread) {
          await apiRequest(base + 'notices/read', { token: api.token, method: 'POST', body: { id } });
        }
      } catch (error) {
        // Earlier requests may already have changed readAt.
        api.retry();
        throw error;
      }
    }, 'Все уведомления прочитаны');
  }
  return (
    <section className="uf-inbox">
      <header>
        <h2>Уведомления</h2>
        {close && <button aria-label="Закрыть уведомления" onClick={close}>
          <img alt="" src="/design-system/inbox/close.svg" />
        </button>}
      </header>
      <section className="uf-inbox-tools">
        <div className="student-schedule__view-switch">
          {['Все', 'Непрочитанные'].map((label, index) => (
            <button key={label} aria-pressed={unreadOnly === !!index}
              className={unreadOnly === !!index ? 'is-selected' : ''} onClick={() => filterUnread(!!index)}>
              {label}
            </button>
          ))}
        </div>
        <div>
          <span>{items ? (unread.length ? 'Новых: ' + unread.length : 'Нет непрочитанных') : 'Загрузка…'}</span>
          {!!unread.length && <button disabled={api.busy} onClick={readAll}>Прочитать все</button>}
          {settings && <button onClick={settings}>Настройки</button>}
        </div>
      </section>
      {api.error && <p role="alert">{api.error} <button onClick={api.retry}>Повторить</button></p>}
      {items && !groups.size && <section className="uf-inbox-empty">
        <img alt="" src="/design-system/inbox/empty.svg" />
        <h2>{unreadOnly ? 'Все прочитано' : 'Уведомлений пока нет'}</h2>
        {unreadOnly && <>
          <p>Новых уведомлений пока нет. Все предыдущие уведомления доступны во вкладке «Все».</p>
          <button onClick={() => filterUnread(false)}>Все уведомления</button>
        </>}
      </section>}
      {[...groups].sort(([a], [b]) => b.localeCompare(a)).map(([day, rows]) => (
        <section key={day} className="uf-inbox-day">
          <h2>{day === today ? 'Сегодня' : day === yesterday ? 'Вчера' : new Date(day).toLocaleDateString('ru-RU')}</h2>
          {rows.map(item => (
            <article key={item.id}>
              <img src="/design-system/inbox/note.svg" alt="" />
              <div>
                <strong>{item.body}</strong>
                <small>{universityTime(new Date(item.createdAt)).time.slice(0, 5)}</small>
                {!item.readAt && <button disabled={api.busy} aria-label={'Отметить прочитанным: ' + item.body}
                  onClick={() => api.save(base + 'notices/read', { id: item.id })}>Отметить прочитанным</button>}
              </div>
            </article>
          ))}
        </section>
      ))}
    </section>
  );
}

export function RecordBook({ api, base, teacher, members, courses, userId }: Props) {
  const path = base + 'results';
  const rows = useData(api, path, () => api.get<Result[]>(path));
  const terms = [...new Set(rows?.map((r) => r.term))].sort().reverse();
  const own = courses?.filter((c) => c.teacherUserId === userId);
  return (
    <section className="portal live-stack">
      {teacher && !!own?.length && members && (
        <form
          className="surface"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void api.save(path, {
              userId: Number(f.get('userId')),
              courseId: Number(f.get('courseId')),
              term: f.get('term'),
              mark: Number(f.get('mark')),
            });
          }}
        >
          <h2>Итог за семестр</h2>
          <label>
            Студент
            <select required name="userId">
              {members
                .filter((m) => m.role !== 'teacher')
                .map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {person(members, m.userId)}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Курс
            <select name="courseId">
              {own.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Год начала учебного года и семестр
            <input name="term" placeholder="2026-1" required pattern="20[0-9]{2}-[12]" />
          </label>
          <label>
            Оценка
            <input name="mark" type="number" min="2" max="5" required />
          </label>
          <button disabled={api.busy}>Опубликовать итог</button>
        </form>
      )}
      {!rows && !api.error && <p>Загрузка…</p>}
      {rows?.length === 0 && <p>Итоговых оценок пока нет</p>}
      {terms.map((term) => {
        const results = rows!.filter((r) => r.term === term);
        const year = Number(term.slice(0, 4));
        return (
          <article className="surface live-stack" key={term}>
            <h2>
              {year}/{year + 1} · {term.endsWith('1') ? 'Сентябрь — январь' : 'Февраль — август'}
            </h2>
            {!teacher && (
              <strong>
                Средний балл · {(results.reduce((sum, r) => sum + r.mark, 0) / results.length).toFixed(2)}
              </strong>
            )}
            {results.map((r) => (
              <p key={r.id}>
                {teacher && person(members, r.userId) + ' · '}
                {r.subject} · <strong>{r.mark}</strong>
              </p>
            ))}
          </article>
        );
      })}
    </section>
  );
}

function QuizCard({ quiz, groupId, api, base, teacher, members, onTestActiveChange }: Props & { quiz: Quiz; groupId: number }) {
  const attempt = quiz.attempts[0];
  const [started, setStarted] = useState(() => performance.now());
  const [elapsed, tick] = useState(0);
  const [confirmStart, setConfirmStart] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>(() => {
    const saved: Record<number, number> = {};
    quiz.savedAnswers?.forEach((value, index) => {
      if (value !== null) saved[index] = value;
    });
    return saved;
  });
  const [failedChoice, setFailedChoice] = useState<number>();
  const complete = quiz.questions.every((_, index) => answers[index] !== undefined);
  async function choose(choiceIndex: number) {
    setFailedChoice(undefined);
    const saved = await api.run(() => apiRequest(base + 'quizzes/answer', {
      token: api.token,
      method: 'POST',
      body: { quizId: quiz.id, questionIndex, choiceIndex },
    }), '', false);
    if (saved) setAnswers((current) => ({ ...current, [questionIndex]: choiceIndex }));
    else setFailedChoice(choiceIndex);
  }
  const [showQuestionMap, setShowQuestionMap] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const now = Date.parse(quiz.serverTime) + elapsed;
  const upcoming = quiz.opensAt && Date.parse(quiz.opensAt) > now;
  const closed = quiz.dueAt && Date.parse(quiz.dueAt) <= now;
  const remaining = attempt ? Math.ceil((Date.parse(attempt.deadline) - now) / 1000) : 0;
  const active = !teacher && attempt?.score === null && remaining > 0 && quiz.questions.length > 0;
  const completed = !teacher && attempt?.score !== null && attempt?.score !== undefined;
  const expired = !teacher && attempt?.score === null && remaining <= 0;
  useEffect(() => {
    setStarted(performance.now());
    tick(0);
  }, [quiz.serverTime]);
  useEffect(() => {
    if (!active && (teacher || attempt || closed || (!quiz.opensAt && !quiz.dueAt))) return;
    const timer = setInterval(() => tick(performance.now() - started), 1000);
    return () => clearInterval(timer);
  }, [active, started, teacher, attempt, closed, quiz.opensAt, quiz.dueAt]);
  useEffect(() => {
    onTestActiveChange?.(active);
  }, [active, onTestActiveChange]);
  return (
    <article className={`surface live-stack quiz-card${active || completed || expired ? ' quiz-card--active' : ''}`}>
      {!active && !completed && !expired && <><header className="quiz-card__heading">
        <img className="quiz-card__art" src="/design-system/artwork-exam.svg" alt="" />
        <div><h2>{quiz.title}</h2><p>Проверка знаний · тест</p></div>
      </header>
      <div className="quiz-card__facts">
        <div><span>Вопросов</span><strong>{quiz.total}</strong></div>
        <div><span>Время на попытку</span><strong>{quiz.minutes} минут</strong></div>
        <div><span>Попытки</span><strong>{attempt ? '1 из 1' : '0 из 1'}</strong></div>
      </div></>}
      {teacher ? (
        quiz.attempts.length ? (
          quiz.attempts.map((a) => (
            <p key={a.userId}>
              {person(members, a.userId)} ·{' '}
              {a.score === null
                ? Date.parse(a.deadline) > now
                  ? 'В процессе'
                  : 'Время истекло'
                : a.score + ' из ' + quiz.total}
            </p>
          ))
        ) : (
          <p className="quiz-card__note">Попыток пока нет</p>
        )
      ) : !attempt ? (
        <>
          <section className="quiz-card__before">
            <h3>Перед началом</h3>
            <p>Таймер идёт даже при выходе. Каждый выбор сохраняется автоматически. К пропущенным вопросам можно вернуться до отправки.</p>
            <small>Во время теста ИИ-помощник недоступен.</small>
          </section>
          <button className="quiz-primary" disabled={api.busy || !!upcoming || !!closed} onClick={() => setConfirmStart(true)}>{upcoming ? "Ещё не открыт" : closed ? "Срок истёк" : "Начать тест"}</button>
          {confirmStart && <div className="quiz-modal-backdrop" role="presentation"><section className="quiz-modal" role="dialog" aria-modal="true" aria-labelledby={`quiz-start-${quiz.id}`}>
            <h3 id={`quiz-start-${quiz.id}`}>Начать тест?</h3><p>После начала запустится таймер на {quiz.minutes} минут. Попытка одна, завершить её нужно до окончания времени.{quiz.dueAt && ' Срок сдачи: ' + dateTime(quiz.dueAt)}</p>
            <button className="quiz-primary" disabled={api.busy || !!closed || !!upcoming} onClick={() => { setConfirmStart(false); void api.run(() => portalStartQuiz({ groupId, body: { quizId: quiz.id } }, api.token), 'Попытка начата'); }}>Начать попытку</button>
            <button className="quiz-secondary" onClick={() => setConfirmStart(false)}>Отмена</button>
          </section></div>}
        </>
      ) : attempt.score !== null ? (
        <section className="quiz-result"><h2>{quiz.title}</h2><strong>{attempt.score} из {quiz.total} баллов{quiz.total > 0 ? ` · ${Math.round(attempt.score / quiz.total * 100)}%` : ''}</strong><div><span>Верно</span><b>{attempt.score}</b></div><div><span>Ошибок</span><b>{quiz.total - attempt.score}</b></div><div><span>Попытка</span><b>1 из 1</b></div></section>
      ) : !expired && !active ? (
        <div className="quiz-expired" role="status"><strong>Вопросы недоступны</strong><p>Не удалось получить вопросы активной попытки.</p><button className="quiz-secondary" onClick={api.retry}>Обновить</button></div>
      ) : !active ? (
        <div className="quiz-expired" role="status"><strong>Время вышло</strong><p>Время для отправки ответов закончилось. Сохранённые ответы доступны серверу.</p><button className="quiz-secondary" onClick={api.retry}>Обновить</button></div>
      ) : (
        <section className="quiz-run">
          <header className="quiz-run__bar"><strong>Вопрос {questionIndex + 1} из {quiz.questions.length}</strong><button className="quiz-secondary" onClick={() => setShowQuestionMap(!showQuestionMap)}>Все вопросы</button><span className={remaining < 60 ? 'is-urgent' : ''}>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</span></header>
          {showQuestionMap && <nav className="quiz-map" aria-label="Все вопросы">{quiz.questions.map((_, index) => <button key={index} className={`${index === questionIndex ? 'is-current' : ''} ${answers[index] !== undefined ? 'is-answered' : ''}`} disabled={api.busy} onClick={() => { setFailedChoice(undefined); setQuestionIndex(index); setShowQuestionMap(false); }}>Вопрос {index + 1}{answers[index] !== undefined ? ' · Отвечен' : ''}</button>)}</nav>}
          <form onSubmit={(event) => { event.preventDefault(); setFailedChoice(undefined); if (questionIndex < quiz.questions.length - 1) setQuestionIndex((value) => value + 1); else setConfirmFinish(true); }}>
            <fieldset className="quiz-question"><legend><span className="quiz-question__hint">Выберите один ответ</span>{quiz.questions[questionIndex].prompt}</legend>
              {quiz.questions[questionIndex].choices.map((choice, choiceIndex) => <label className={`quiz-choice ${answers[questionIndex] === choiceIndex ? 'is-selected' : ''}`} key={choiceIndex}><input type="radio" name={`question-${questionIndex}`} value={choiceIndex} checked={answers[questionIndex] === choiceIndex} disabled={api.busy} onChange={() => void choose(choiceIndex)} /><span className="quiz-choice__marker" />{choice}</label>)}
            </fieldset>
            <div className="quiz-autosave" role="status">
              {api.busy ? 'Сохранение…' : failedChoice !== undefined
                ? <>Ответ не сохранён. <button type="button" onClick={() => void choose(failedChoice)}>Повторить</button></>
                : answers[questionIndex] !== undefined ? 'Все ответы сохранены' : 'Выберите один вариант'}
            </div>
            <div className="quiz-run__actions">{questionIndex > 0 && <button className="quiz-secondary" type="button" disabled={api.busy} onClick={() => { setFailedChoice(undefined); setQuestionIndex((value) => value - 1); }}>Назад</button>}<button className="quiz-primary" disabled={api.busy} type="submit">{questionIndex < quiz.questions.length - 1 ? answers[questionIndex] === undefined ? 'Пропустить' : 'Далее' : 'Завершить тест'}</button></div>
          </form>
          <aside className="quiz-run__navigator" aria-label="Навигация по вопросам">
            <h3>Вопросы</h3>
            <div className="quiz-run__numbers">{quiz.questions.map((_, index) => <button type="button" key={index} aria-label={`Вопрос ${index + 1}${answers[index] !== undefined ? ', отвечен' : ''}`} aria-current={index === questionIndex ? 'step' : undefined} disabled={api.busy} className={`${index === questionIndex ? 'is-current' : ''} ${answers[index] !== undefined ? 'is-answered' : ''}`} onClick={() => { setFailedChoice(undefined); setQuestionIndex(index); setShowQuestionMap(false); }}>{index + 1}</button>)}</div>
            <p>Выберите номер, чтобы перейти к вопросу</p>
            <button type="button" className="quiz-secondary" onClick={() => setShowQuestionMap(!showQuestionMap)}>Все вопросы</button>
            <button type="button" className="quiz-run__finish" onClick={() => setConfirmFinish(true)}>Завершить досрочно</button>
          </aside>
          {confirmFinish && <div className="quiz-modal-backdrop" role="presentation"><section className="quiz-modal" role="dialog" aria-modal="true" aria-labelledby={`quiz-finish-${quiz.id}`}><h3 id={`quiz-finish-${quiz.id}`}>Завершить тест?</h3><p>{Object.keys(answers).length} из {quiz.questions.length} вопросов отвечено. {complete ? 'После отправки изменить ответы нельзя.' : 'Ответьте на оставшиеся вопросы через «Все вопросы».'}</p><button className="quiz-primary" disabled={api.busy || !complete} onClick={() => { setConfirmFinish(false); void api.save(base + 'quizzes/finish', { quizId: quiz.id, answers: quiz.questions.map((_, index) => answers[index]) }, 'POST', 'Тест завершён'); }}>Отправить ответы</button><button className="quiz-secondary" onClick={() => setConfirmFinish(false)}>Вернуться к тесту</button></section></div>}
        </section>
      )}
    </article>
  );
}

function QuizEditor({ api, groupId, subject, training, templates }: { templates: Quiz[]; api: Api; groupId: number; subject?: string; training?: boolean }) {
  const [count, setCount] = useState(1);
  const [source, select] = useState('');
  const template = templates.find(item => String(item.id) === source);
  return (
    <details className="surface">
      <summary>{subject ? 'Назначить тест' : 'Создать тест для группы'}</summary>
      {!!templates.length && <label>Выбор теста из базы
        <select value={source} onChange={event => {
          select(event.target.value);
          setCount(templates.find(q => String(q.id) === event.target.value)?.questions.length || 1);
        }}>
          <option value="">Новый тест</option>
          {templates.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}
        </select>
      </label>}
      {template && <p>Проверьте вопросы и укажите правильные ответы перед назначением.</p>}
      <form key={source}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fields = new FormData(form);
          const questions = Array.from({ length: count }, (_, i) => ({
            prompt: String(fields.get('prompt' + i)),
            choices: String(fields.get('choices' + i))
              .split(/\r?\n/)
              .map((s) => s.trim())
              .filter(Boolean),
            correct: Number(fields.get('correct' + i)) - 1,
          }));
          if (
            await api.run(() => portalPublishQuiz({ groupId, body: {
              title: String(fields.get('title')),
              subject: String(fields.get('subject')).trim() || null,
              opensAt: fields.get('opensAt') ? new Date(fields.get('opensAt') + '+03:00').toISOString() : null,
              dueAt: fields.get('dueAt') ? new Date(fields.get('dueAt') + '+03:00').toISOString() : null,
              training: fields.has('training'),
              minutes: Number(fields.get('minutes')),
              questions,
            } }, api.token), 'Тест опубликован')
          ) {
            form.reset();
            setCount(1);
            select('');
          }
        }}
      >
        <label>
          Название
          <input name="title" required maxLength={180} defaultValue={template?.title} />
        </label>
        <label>Дисциплина<input name="subject" maxLength={180} defaultValue={subject ?? template?.subject ?? ''} readOnly={!!subject} /></label>
        <label>Открытие (Киров)<input type="datetime-local" name="opensAt" /></label>
        <label>Срок сдачи (Киров)<input type="datetime-local" name="dueAt" /></label>
        {training === undefined ? <label><input type="checkbox" name="training" /> Тренировочный тест</label>
          : training && <input type="hidden" name="training" value="1" />}
        <label>
          Время в минутах
          <input name="minutes" type="number" defaultValue={template?.minutes ?? 10} min={1} max={180} required />
        </label>
        {Array.from({ length: count }, (_, i) => (
          <fieldset key={i}>
            <legend>Вопрос {i + 1}</legend>
            <label>
              Формулировка
              <input name={'prompt' + i} defaultValue={template?.questions[i]?.prompt} required maxLength={500} />
            </label>
            <label>
              От 2 до 8 вариантов, каждый с новой строки
              <textarea name={'choices' + i} defaultValue={template?.questions[i]?.choices.join('\n')} required />
            </label>
            <label>
              Номер правильного ответа
              <input name={'correct' + i} type="number" min={1} max={8} required />
            </label>
          </fieldset>
        ))}
        <div className="live-actions">
          {count < 50 && (
            <button type="button" onClick={() => setCount(count + 1)}>
              Добавить вопрос
            </button>
          )}
          {count > 1 && (
            <button type="button" onClick={() => setCount(count - 1)}>
              Удалить последний
            </button>
          )}
        </div>
        <button disabled={api.busy}>Опубликовать тест</button>
      </form>
    </details>
  );
}

export function Quizzes(props: Props & { groupId: number; firstQuizId?: number; subject?: string; training?: boolean; canPublish?: boolean }) {
  const { api, base } = props;
  const [activeTests, setActiveTests] = useState<Record<number, boolean>>({});
  const path = base + 'quizzes';
  const quizzes = useData(api, path, signal => portalListQuizzes({ groupId: props.groupId }, api.token, signal));
  useEffect(() => {
    props.onTestActiveChange?.(Object.values(activeTests).some(Boolean));
  }, [activeTests, props.onTestActiveChange]);
  const items = quizzes?.filter(q => (!props.subject || q.subject?.trim().toLowerCase() === props.subject.trim().toLowerCase())
    && (props.training === undefined || q.training === props.training));
  if (!items) return api.error ? null : <p>Загрузка…</p>;
  return (
    <section className="portal live-stack">
      {props.teacher && props.canPublish !== false && <QuizEditor templates={items.filter(q => q.questions.length)} api={api} groupId={props.groupId} subject={props.subject} training={props.training} />}
      {items.length ? (
        items.map((quiz) => <div key={quiz.id} hidden={!props.teacher && props.firstQuizId !== undefined && quiz.id !== props.firstQuizId}><QuizCard quiz={quiz} {...props} onTestActiveChange={(active) => setActiveTests((current) => current[quiz.id] === active ? current : ({ ...current, [quiz.id]: active }))} /></div>)
      ) : (
        <p>Тестов пока нет</p>
      )}
      {!props.teacher && props.firstQuizId !== undefined && !items.some((quiz) => quiz.id === props.firstQuizId) && <p>Тест недоступен</p>}
    </section>
  );
}

export function Appeal({
  api,
  base,
  assignmentId,
  gradeId,
  thread,
}: {
  thread?: Thread;
  api: Api;
  base: string;
  assignmentId: number;
  gradeId: number;
}) {
  if (thread)
    return (
      <p>
        Апелляция №{thread.id} · {states[thread.status]} · Подробнее в обращениях
      </p>
    );
  return (
    <details className="portal">
      <summary>Подать апелляцию</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void api.save(
            base + 'appeals',
            { assignmentId, gradeId, body: new FormData(e.currentTarget).get('body') },
            'POST',
            'Апелляция зарегистрирована. Ответ появится в разделе «Обращения».',
          );
        }}
      >
        <label>
          Основание
          <textarea name="body" required maxLength={4000} />
        </label>
        <button disabled={api.busy}>Отправить преподавателю</button>
      </form>
    </details>
  );
}

export function Threads({ api, base, teacher, userId, members }: Props) {
  const path = base + 'threads';
  const items = useData(api, path, () => api.get<Thread[]>(path));
  return (
    <section className="portal live-stack">
      {!teacher && (
        <details className="surface">
          <summary>Написать преподавателям группы</summary>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              if (await api.save(base + 'support', Object.fromEntries(new FormData(form)))) form.reset();
            }}
          >
            <label>
              Тема
              <input name="title" maxLength={180} required />
            </label>
            <label>
              Сообщение
              <textarea name="body" maxLength={4000} required />
            </label>
            <button disabled={api.busy}>Создать обращение</button>
          </form>
        </details>
      )}
      {!items && !api.error && <p>Загрузка…</p>}
      {items?.length === 0 && <p>Обращений пока нет</p>}
      {items?.map((t) => (
        <article className="surface live-stack" key={t.id}>
          <small>
            {t.gradeId ? 'Апелляция по оценке №' + t.gradeId : 'Поддержка'} · {states[t.status]}
          </small>
          <h2>
            №{t.id} · {t.title}
          </h2>
          {t.messages.map((m, i) => (
            <div key={i}>
              <small>
                {m.authorId === userId ? 'Вы' : teacher ? person(members, m.authorId) : 'Преподаватель'} ·{' '}
                {dateTime(m.createdAt)}
              </small>
              <p>{m.body}</p>
            </div>
          ))}
          {t.status === 'open' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                void api.save(base + 'replies', {
                  threadId: t.id,
                  body: f.get('body'),
                  decision: f.get('decision') || undefined,
                });
              }}
            >
              <label>
                Ответ
                <textarea name="body" maxLength={4000} required />
              </label>
              {teacher && (
                <select aria-label="Решение" name="decision">
                  <option value="">Продолжить переписку</option>
                  {t.gradeId ? (
                    <>
                      <option value="accepted">Удовлетворить апелляцию</option>
                      <option value="rejected">Отклонить апелляцию</option>
                    </>
                  ) : (
                    <option value="closed">Закрыть обращение</option>
                  )}
                </select>
              )}
              <button disabled={api.busy}>Отправить</button>
            </form>
          )}
        </article>
      ))}
    </section>
  );
}

const channelNames = { telegram: 'Telegram', max: 'MAX', vk: 'VK' };
type Channel = { provider: keyof typeof channelNames; enabled: boolean };

export function Channels({ api }: { api: Api }) {
  const path = '/portal/v1/channels';
  const channels = useData(api, path, (signal) => api.get<Channel[]>(path, signal));
  return (
    <section className="live-stack">
      <h3>Каналы уведомлений</h3>
      {!channels && !api.error && <p>Загрузка каналов…</p>}
      {channels?.length === 0 && <p>Нет подключённых мессенджеров</p>}
      {!!channels?.length && <small>Выбор действует для всех групп. Рассылка пока недоступна.</small>}
      {channels?.map(({ provider, enabled }) => (
        <label key={provider}>
          <input
            type="checkbox"
            disabled={api.busy}
            checked={enabled}
            onChange={() => api.save(path, { provider, enabled: !enabled }, 'PUT', 'Настройки сохранены')}
          />
          {' '}{channelNames[provider]}
        </label>
      ))}
    </section>
  );
}
