import { TeacherBack } from './TeacherBack';
import { portalListQuizzes, portalPublishQuiz, type Quiz, type Thread } from '../../../shared/api/academic.generated';
import { useState } from 'react';
import { useData, dateTime, type Api, type Course, type Member } from '../model/learning';
import { apiRequest } from '../../../shared/api';
import { StudentQuiz } from './StudentQuiz';
import { LessonArt } from './LessonArt';
import './portal.css';
import './grade-book.css';

type Result = { id: number; userId: number; subject: string; mark: number; term: string };
export type { Thread } from '../../../shared/api/academic.generated';
type Props = {
  api: Api;
  base: string;
  teacher: boolean;
  userId: number;
  members?: Member[];
  courses?: Course[];
};
const states = { open: 'Открыто', closed: 'Закрыто', accepted: 'Удовлетворена', rejected: 'Отклонена' };
const person = (members: Member[] | undefined, id: number) => {
  const m = members?.find((m) => m.userId === id);
  return m ? m.lastName + ' ' + m.firstName : '№' + id;
};

export function RecordBook({ api, base, teacher, members, courses, userId }: Props) {
  const path = base + 'results';
  const rows = useData(api, path, () => api.get<Result[]>(path));
  const terms = [...new Set(rows?.map((r) => r.term))].sort().reverse();
  if (!teacher) return (
    <section className="grade-book record-book">
      {!rows && !api.error && <p role="status">Загрузка зачётки…</p>}
      {rows?.length === 0 && <div className="gb-panel"><p>Итоговых оценок пока нет</p></div>}
      {terms.map(term => {
        const results = rows!.filter(row => row.term === term);
        const year = Number(term.slice(0, 4));
        const average = results.reduce((sum, row) => sum + row.mark, 0) / results.length;
        return (
          <article className="gb-panel" key={term}>
            <h2>{year}/{year + 1}</h2>
            <small>{term.endsWith('1') ? 'Сентябрь — январь' : 'Февраль — август'}</small>
            <div className="record-book-average">
              Средний балл <strong>{average.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            </div>
            {results.map(row => (
              <div className="gb-row" key={row.id}>
                <LessonArt subject={row.subject} />
                <span>{row.subject}</span>
                <em className={row.mark === 2 ? 'failed' : undefined}>{row.mark}</em>
              </div>
            ))}
          </article>
        );
      })}
    </section>
  );
  const own = courses?.filter((c) => c.teacherUserId === userId);
  return (
    <section className="portal live-stack">
      {!!own?.length && members && (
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
      <details className="surface">
        <summary>Условия зачёта</summary>
        <p>Для отдельной работы выберите «Зачёт» или «Незачёт» при проверке. Итог за семестр выставляется отдельно по шкале от 2 до 5.</p>
        <p>Автоматического перевода баллов в зачёт нет. Следуйте критериям дисциплины.</p>
      </details>
      {rows?.length === 0 && <p>Итоговых оценок пока нет</p>}
      {terms.map((term) => {
        const results = rows!.filter((r) => r.term === term);
        const year = Number(term.slice(0, 4));
        return (
          <article className="surface live-stack" key={term}>
            <h2>
              {year}/{year + 1} · {term.endsWith('1') ? 'Сентябрь — январь' : 'Февраль — август'}
            </h2>
            {results.map((r) => (
              <p key={r.id}>
                {person(members, r.userId)} ·
                {r.subject} · <strong>{r.mark}</strong>
              </p>
            ))}
          </article>
        );
      })}
    </section>
  );
}

function QuestionEditor({ index, template }: { index: number; template?: Quiz['questions'][number] }) {
  const [kind, setKind] = useState(template?.kind ?? 'single');
  const choice = kind === 'single' || kind === 'multiple';
  return <fieldset>
    <legend>Вопрос {index + 1}</legend>
    <label>Тип вопроса
      <select name={'kind' + index} value={kind} onChange={event => setKind(event.target.value as typeof kind)}>
        <option value="single">Один ответ</option>
        <option value="multiple">Несколько ответов</option>
        <option value="text">Строка</option>
        <option value="number">Число</option>
      </select>
    </label>
    <label>Формулировка
      <input name={'prompt' + index} defaultValue={template?.prompt} required maxLength={500} />
    </label>
    {choice && <label>От 2 до 8 вариантов, каждый с новой строки
      <textarea name={'choices' + index} defaultValue={template?.choices.join('\n')} required />
    </label>}
    <label>{kind === 'single' ? 'Номер правильного ответа' : kind === 'multiple' ? 'Номера правильных ответов через запятую' : 'Правильный ответ'}
      <input key={kind} name={'correct' + index} type={kind === 'single' ? 'number' : 'text'}
        min={1} max={8} maxLength={500} required />
    </label>
  </fieldset>;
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
          const questions = Array.from({ length: count }, (_, i) => {
            const kind = fields.get('kind' + i) as Quiz['questions'][number]['kind'];
            const value = String(fields.get('correct' + i)).trim();
            const correct = kind === 'multiple' ? value.split(',').map(index => Number(index) - 1)
              : kind === 'single' ? Number(value) - 1 : value;
            return {
              kind, correct,
              prompt: String(fields.get('prompt' + i)),
              choices: String(fields.get('choices' + i) ?? '').split(/\r?\n/).map(line => line.trim()).filter(Boolean),
            };
          });
          if (
            await api.run(() => portalPublishQuiz({ groupId, body: {
              title: String(fields.get('title')),
              subject: String(fields.get('subject')).trim() || null,
              opensAt: fields.get('opensAt') ? new Date(fields.get('opensAt') + '+03:00').toISOString() : null,
              dueAt: fields.get('dueAt') ? new Date(fields.get('dueAt') + '+03:00').toISOString() : null,
              training: fields.has('training'),
              minutes: Number(fields.get('minutes')),
              maxAttempts: Number(fields.get('maxAttempts')),
              passScore: fields.get('passScore') ? Number(fields.get('passScore')) : null,
              allowReview: fields.has('allowReview'),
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
          Время в минутах (0 — без таймера, укажите срок сдачи)
          <input name="minutes" type="number" defaultValue={template?.minutes ?? 10} min={0} max={180} required />
        </label>
        <label>Попыток в оценочном тесте<input name="maxAttempts" type="number" defaultValue={template?.maxAttempts ?? 1} min={1} max={50} required /></label>
        <label>Проходной балл<input name="passScore" type="number" min={0} max={count} defaultValue={template?.passScore ?? ''} /></label>
        <label><input name="allowReview" type="checkbox" />Разрешить разбор после последней попытки или срока сдачи, в тренировке — после каждой попытки</label>
        {Array.from({ length: count }, (_, i) => <QuestionEditor key={i} index={i} template={template?.questions[i]} />)}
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
  const [assignedId, setAssignedId] = useState<number>();
  const [startedId, setStartedId] = useState<number>();
  const path = base + 'quizzes';
  const quizzes = useData(api, path, signal => portalListQuizzes({ groupId: props.groupId }, api.token, signal));
  const items = quizzes?.filter(q => (!props.subject || q.subject?.trim().toLowerCase() === props.subject.trim().toLowerCase())
    && (props.training === undefined || q.training === props.training));
  if (!items) return api.error ? null : <p>Загрузка…</p>;
  const assigned = props.teacher && items.find(item => item.id === assignedId);
  if (assigned) return (
    <section className="portal live-stack">
      <TeacherBack onClick={() => setAssignedId(undefined)} />
      <h2>Назначенный тест</h2>
      <h3>{assigned.title}</h3>
      <p>{assigned.opensAt ? 'Открытие · ' + dateTime(assigned.opensAt) : 'Открыт сразу'}</p>
      <p>{assigned.dueAt ? 'Срок сдачи · ' + dateTime(assigned.dueAt) : 'Без срока сдачи'}</p>
      <p>{assigned.minutes ? assigned.minutes + ' минут' : 'Без таймера'} · {assigned.training ? 'Тренировка' : 'Попыток на студента: ' + (assigned.maxAttempts ?? 1)}</p>
      <p>Вопросов: {assigned.total}</p>
      {!assigned.attempts.length && <p>Попыток пока нет</p>}
      {assigned.attempts.map((row, index) => <p key={row.id ?? index}>
        {person(props.members, row.userId)} · {row.score === null ? 'В процессе' : row.score + ' из ' + assigned.total}
      </p>)}
    </section>
  );
  return (
    <section className="portal live-stack">
      {props.teacher && props.canPublish !== false && <QuizEditor templates={items.filter(q => q.questions.length)} api={api} groupId={props.groupId} subject={props.subject} training={props.training} />}
      {items.length ? (
        props.teacher ? items.map(quiz => (
          <button key={quiz.id} className="tc-entry" onClick={() => setAssignedId(quiz.id)}>
            <span>{quiz.title}<small>{quiz.total} вопр. · Попыток: {quiz.attempts.length}</small></span>
          </button>
        )) : items.filter(quiz => props.firstQuizId === undefined || props.firstQuizId === quiz.id).map(quiz =>
          <StudentQuiz key={quiz.id} quiz={quiz} groupId={props.groupId} api={api} started={startedId === quiz.id} onStart={() => setStartedId(quiz.id)} />)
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
