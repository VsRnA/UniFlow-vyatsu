import { useState, type ReactNode } from 'react';
import { FileText, ChevronRight } from 'lucide-react';
import {
  academic,
  assignmentPath,
  coursesPath,
  dateTime,
  useData,
  type Api,
  type Assignment,
  type Course,
  type Grade,
  type Material,
  type Member,
  type Notice,
  type Submission,
  type Variant,
} from '../model/learning';

export function Editor({
  title,
  children,
  api,
  submit,
}: {
  title: string;
  children: ReactNode;
  api: Api;
  submit: (data: FormData) => Promise<boolean | undefined>;
}) {
  return (
    <form
      className="inline-create"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        if (await submit(new FormData(form))) form.reset();
      }}
    >
      {children}
      <button className="primary" disabled={api.busy}>
        {title}
      </button>
    </form>
  );
}
const titleField = (
  <label>
    Название
    <input name="title" required maxLength={255} pattern=".*\S.*" />
  </label>
);
const fileField = (
  <label>
    Файл PDF или DOCX до 10 МБ
    <input type="file" name="file" accept=".pdf,.docx" required />
  </label>
);
export function Tasks({ items, open }: { items?: Assignment[]; open: (task: Assignment) => void }) {
  if (!items) return <p>Загрузка заданий…</p>;
  return (
    <div className="assignments-list">
      {items.length ? (
        items.map((a) => (
          <button key={a.id} className="assignment-row" onClick={() => open(a)}>
            <span className="file-mark">
              <FileText size={18} />
            </span>
            <span className="assignment-copy">
              <strong>{a.title}</strong>
              {a.courseName && <small>{a.courseName}</small>}
              <small>
                {a.mySubmissionState && states[a.mySubmissionState] + ' · '}
                {a.myScore !== undefined && 'Балл: ' + a.myScore + ' · '}
                {a.myOutcome && (a.myOutcome === 'passed' ? 'Зачёт · ' : 'Незачёт · ')}
                {a.state === 'draft' ? 'Черновик · ' : ''}
                {Date.parse(a.dueAt) <= Date.now() ? 'Срок истёк ' : 'До '}{dateTime(a.dueAt)}
              </small>
            </span>
            <ChevronRight size={18} />
          </button>
        ))
      ) : (
        <div className="inline-empty">Заданий пока нет</div>
      )}
    </div>
  );
}
export function Notices({
  api,
  courses,
  canPublish = false,
  university = false,
}: {
  api: Api;
  courses: Course[];
  canPublish?: boolean;
  university?: boolean;
}) {
  const paths = courses.map((c) => coursesPath + '/' + c.id + '/announcements');
  if (university) paths.unshift('/announcements/v1');
  const items = useData(api, JSON.stringify(paths), async () => {
    const lists = await Promise.all(paths.map((path) => api.get<Notice[]>(path)));
    return lists.flat().sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  });
  return (
    <section className="surface announcement-feed">
      {canPublish && (
        <Editor
          api={api}
          title="Опубликовать"
          submit={(data) => api.save(paths[0], Object.fromEntries(data))}
        >
          {titleField}
          <label>
            Текст {university ? 'для всего университета' : 'для курса'}
            <textarea required name="body" maxLength={20000} />
          </label>
        </Editor>
      )}
      {!items ? (
        <p>Загрузка объявлений…</p>
      ) : items.length ? (
        items.map((n) => (
          <article key={(n.courseId ?? 'uni') + '-' + n.id} className="announcement-item">
            <small>
              {courses.find((c) => c.id === n.courseId)?.name ?? 'ВятГУ'} · {dateTime(n.publishedAt)}
            </small>
            <h3>{n.title}</h3>
            <p>{n.body}</p>
          </article>
        ))
      ) : (
        <div className="inline-empty">Объявлений пока нет</div>
      )}
    </section>
  );
}
export function CoursePanel({
  api,
  course,
  owner,
  tasks,
  open,
}: {
  api: Api;
  course: Course;
  owner: boolean;
  tasks?: Assignment[];
  open: (task: Assignment) => void;
}) {
  const [tab, select] = useState('Задания');
  const path = coursesPath + '/' + course.id;
  const materials = useData(api, tab === 'Материалы' ? path : '', () =>
    api.get<Material[]>(path + '/materials'),
  );
  return (
    <section className="surface course-content">
      <div className="tab-bar">
        {['Задания', 'Материалы', 'Объявления'].map((t) => (
          <button key={t} className={tab === t ? 'chosen' : ''} onClick={() => select(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'Задания' && (
        <>
          <Tasks items={tasks?.filter((a) => a.courseId === course.id)} open={open} />
          {owner && (
            <Editor
              api={api}
              title="Опубликовать задание"
              submit={(data) =>
                api.save(path + '/assignments', {
                  title: data.get('title'),
                  instructions: data.get('instructions'),
                  assignmentType: data.get('type'),
                  state: 'published',
                  dueAt: new Date(String(data.get('due'))).toISOString(),
                  allowResubmission: data.has('repeat'),
                })
              }
            >
              {titleField}
              <label>
                Условие
                <textarea name="instructions" required maxLength={20000} />
              </label>
              <label>
                Тип
                <select name="type">
                  <option value="lab">Лабораторная</option>
                  <option value="test">Тест</option>
                  <option value="other">Другое</option>
                </select>
              </label>
              <label>
                Срок сдачи
                <input type="datetime-local" required name="due" />
              </label>
              <label>
                <input type="checkbox" name="repeat" /> Разрешить повторную сдачу
              </label>
            </Editor>
          )}
        </>
      )}
      {tab === 'Материалы' && (
        <>
          {!materials ? (
            <p>Загрузка…</p>
          ) : !materials.length ? (
            <div className="inline-empty">Материалов пока нет</div>
          ) : (
            materials.map((m) => (
              <article key={m.id} className="announcement-item">
                <strong>{m.title}</strong>
                <p>{m.description}</p>
                {[m.fileUrl, m.sourceUrl].map(
                  (url, i) =>
                    url &&
                    /^https?:\/\//i.test(url) && (
                      <a key={i} href={url} target="_blank" rel="noreferrer">
                        {i ? 'Источник' : 'Скачать файл'}
                      </a>
                    ),
                )}
              </article>
            ))
          )}
          {owner && (
            <Editor
              api={api}
              title="Добавить материал"
              submit={(data) => api.save(path + '/materials', data)}
            >
              {titleField}
              <input type="hidden" name="materialType" value="lecture" />
              {fileField}
            </Editor>
          )}
        </>
      )}
      {tab === 'Объявления' && <Notices api={api} courses={[course]} canPublish={owner} />}
    </section>
  );
}

const states: Record<string, string> = {
  submitted: 'На проверке',
  accepted: 'Принято',
  rejected: 'Отклонено',
  returned: 'На доработку',
  expired: 'Срок истёк',
  pending: 'Ожидает отправки',
};
export function AssignmentPanel({
  api,
  task,
  owner,
  student,
  members,
}: {
  api: Api;
  task: Assignment;
  owner: boolean;
  student: boolean;
  members: Member[];
}) {
  const path = assignmentPath(task.id);
  const variants = useData(api, path, () => api.get<Variant[]>(path + '/variants'));
  const suffix = owner ? '' : '/me';
  const submissions = useData(api, owner || student ? path + suffix : '', () =>
    api.get<Submission[]>(path + '/submissions' + suffix),
  );
  const grades = useData(api, owner || student ? path + suffix : '', () =>
    api.get<Grade[]>(path + '/grades' + suffix),
  );
  const [link, setLink] = useState<{ id: number; url: string }>();
  const students = owner ? members.filter((m) => m.role !== 'teacher') : [];
  return (
    <section className="surface assignment-detail">
      <strong>До {dateTime(task.dueAt)}</strong>
      <p style={{ whiteSpace: 'pre-wrap' }}>{task.instructions}</p>
      {variants?.map((v) => (
        <div className="roster-row" key={v.id}>
          {v.label} · {v.selectedCount}/{v.capacity}
          {student && (
            <button
              className="secondary-button"
              disabled={api.busy || v.selectedByMe || v.selectedCount >= v.capacity}
              onClick={() =>
                api.save(
                  path + '/variant-selection',
                  { variantId: v.id },
                  'POST',
                  'Выбран вариант ' + v.label,
                )
              }
            >
              {v.selectedByMe ? 'Мой вариант' : 'Выбрать'}
            </button>
          )}
        </div>
      ))}
      {owner && (
        <Editor
          api={api}
          title="Добавить вариант"
          submit={(data) =>
            api.save(path + '/variants', { label: data.get('label'), capacity: Number(data.get('capacity')) })
          }
        >
          <label>
            Вариант
            <input name="label" required />
          </label>
          <label>
            Число мест
            <input name="capacity" type="number" min="1" required />
          </label>
        </Editor>
      )}
      {student &&
        submissions &&
        (!submissions.length || task.allowResubmission) &&
        (Date.parse(task.dueAt) > Date.now() ? (
          <Editor
            api={api}
            title="Отправить на проверку"
            submit={(data) => api.save(path + '/submissions', data)}
          >
            {fileField}
          </Editor>
        ) : (
          <p>Срок сдачи истёк</p>
        ))}
      {(student || owner) && (
        <>
          <h2>Сдачи</h2>
          {!submissions ? (
            <p>Загрузка…</p>
          ) : !submissions.length ? (
            <p>Сдач пока нет</p>
          ) : (
            submissions.map((s) => {
              const member = members.find((m) => m.userId === s.userId);
              const filePath = academic + '/submissions/' + s.id;
              return (
                <article className="submission-card" key={s.id}>
                  <strong>
                    {owner
                      ? member
                        ? member.lastName + ' ' + member.firstName
                        : '#' + s.userId
                      : 'Моя работа'}{' '}
                    · Попытка {s.attemptNumber}
                  </strong>
                  <p>
                    {dateTime(s.submittedAt)} · {states[s.state]}
                  </p>
                  {link?.id === s.id ? (
                    <a href={link.url} target="_blank" rel="noreferrer">
                      Скачать {s.fileName}
                    </a>
                  ) : (
                    <button
                      className="file-download"
                      disabled={api.busy}
                      onClick={() =>
                        api.run(
                          async () => {
                            const { url } = await api.get<{ url: string }>(filePath + '/file');
                            if (!/^https?:\/\//i.test(url)) throw Error('Некорректная ссылка');
                            setLink({ id: s.id, url });
                          },
                          '',
                          false,
                        )
                      }
                    >
                      {s.fileName} · Получить ссылку
                    </button>
                  )}
                  {owner && (
                    <div className="filter-row">
                      {['accepted', 'returned', 'rejected'].map((state) => (
                        <button
                          key={state}
                          disabled={api.busy || s.state === state}
                          onClick={() => api.save(filePath, { state }, 'PATCH')}
                        >
                          {state === 'accepted' ? 'Принять' : state === 'returned' ? 'Вернуть' : 'Отклонить'}
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              );
            })
          )}
          <h2>Оценки</h2>
          {owner && students.length > 0 && (
            <Editor
              api={api}
              title="Выставить оценку"
              submit={(data) =>
                api.save(path + '/grades', {
                  userId: Number(data.get('userId')),
                  resultType: 'score',
                  score: Number(data.get('score')),
                  comment: data.get('comment') || undefined,
                })
              }
            >
              <label>
                Студент
                <select required name="userId">
                  <option value="">Выберите студента</option>
                  {students.map((m) => (
                    <option key={m.userId} value={m.userId}>
                      {m.lastName} {m.firstName} №{m.userId}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Балл
                <input name="score" type="number" min="0" max="100" step="0.01" required />
              </label>
              <label>
                Комментарий
                <textarea name="comment" />
              </label>
            </Editor>
          )}
          {!grades && !api.error && <p>Загрузка оценок…</p>}
          {grades?.length === 0 && <p>Оценок пока нет</p>}
          {grades?.map((g) => (
            <p key={g.id}>
              {owner && '№' + g.userId + ' · '}
              {g.score ?? (g.outcome === 'passed' ? 'Зачёт' : 'Незачёт')} {g.comment}
            </p>
          ))}
        </>
      )}
    </section>
  );
}
