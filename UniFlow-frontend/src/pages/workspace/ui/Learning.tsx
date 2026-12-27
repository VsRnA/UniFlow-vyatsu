import { termName } from '../model/termName';
import {
  createAssignmentGrade, createAssignmentVariant, createCourseAnnouncement, getSubmissionFile,
  listAssignmentGradesForTeacher, listAssignmentSubmissions, listAssignmentVariantsForMember,
  listCourseAnnouncements, listCourseMaterialsForMember, listMyAssignmentGrades, listMyAssignmentSubmissions,
  reviewSubmission, selectAssignmentVariant,
} from '../../../shared/api/academic.generated';
import { announcementSource, searchCatalog } from '../model/catalog';
import { Appeal, type Thread } from './Portal';
import { useState, type ReactNode } from 'react';
import { BookOpen, FileText, ChevronRight, Search } from 'lucide-react';
import {
  validSubmissionUrl,
  assignmentPath,
  coursesPath,
  dateTime,
  useData,
  type Api,
  type Assignment,
  type Course,
  type Material,
  type Member,
  type Notice,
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
                {Date.parse(a.dueAt) <= Date.now() ? 'Срок истёк ' : 'До '}
                {dateTime(a.dueAt)}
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
  const items = useData(api, JSON.stringify(paths), async signal => {
    const lists = await Promise.all(paths.map(async (path, index) => {
      const course = courses[index - (university ? 1 : 0)];
      const rows: Notice[] = course ? await listCourseAnnouncements({ courseId: course.id }, api.token, signal)
        : await api.get<Notice[]>(path, signal);
      return rows.map((row) => ({ ...row, courseId: row.courseId ?? course?.id }));
    }));
    return lists.flat().sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  });
  return (
    <section className="surface announcement-feed">
      {canPublish && (
        <Editor
          api={api}
          title="Опубликовать"
          submit={data => university ? api.save(paths[0], Object.fromEntries(data))
            : api.run(() => createCourseAnnouncement({ courseId: courses[0].id, body: {
              title: String(data.get('title')), body: String(data.get('body')),
            } }, api.token), 'Объявление опубликовано')}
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
              {announcementSource(courses, n.courseId)} · {dateTime(n.publishedAt)}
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
  materialsFirst,
  api,
  course,
  owner,
  tasks,
  open,
}: {
  api: Api;
  materialsFirst?: boolean;
  course: Course;
  owner: boolean;
  tasks?: Assignment[];
  open: (task: Assignment) => void;
}) {
  const [tab, select] = useState(materialsFirst ? 'Материалы' : 'Задания');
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
                  dueAt: new Date(String(data.get('due')) + '+03:00').toISOString(),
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
                Срок сдачи по Кирову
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
              <MaterialCard key={m.id} m={m} />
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

export const states: Record<string, string> = {
  submitted: 'На проверке',
  accepted: 'Принято',
  rejected: 'Отклонено',
  returned: 'На доработку',
  expired: 'Срок истёк',
  pending: 'Ожидает отправки',
};
export function AssignmentPanel({
  studentId,
  portalBase,
  api,
  task,
  owner,
  student,
  members,
}: {
  api: Api;
  studentId?: number;
  portalBase?: string;
  task: Assignment;
  owner: boolean;
  student: boolean;
  members: Member[];
}) {
  const path = assignmentPath(task.id);
  const assignmentId = task.id;
  const variants = useData(api, path, signal => listAssignmentVariantsForMember({ assignmentId }, api.token, signal));
  const suffix = owner ? '' : '/me';
  const allSubmissions = useData(api, owner || student ? path + suffix : '', signal =>
    (owner ? listAssignmentSubmissions : listMyAssignmentSubmissions)({ assignmentId }, api.token, signal),
  );
  const allGrades = useData(api, owner || student ? path + suffix : '', signal =>
    (owner ? listAssignmentGradesForTeacher : listMyAssignmentGrades)({ assignmentId }, api.token, signal),
  );
  const submissions = studentId ? allSubmissions?.filter(s => s.userId === studentId) : allSubmissions;
  const grades = studentId ? allGrades?.filter(g => g.userId === studentId) : allGrades;
  const threadsPath = student && portalBase && grades?.length ? portalBase + 'threads' : '';
  const threads = useData(api, threadsPath, () => api.get<Thread[]>(threadsPath));
  const [link, setLink] = useState<{ id: number; url: string }>();
  const students = owner ? members.filter((m) => m.role !== 'teacher' && (!studentId || m.userId === studentId)) : [];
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
                api.run(() => selectAssignmentVariant({ assignmentId, body: { variantId: v.id } }, api.token),
                  'Выбран вариант ' + v.label)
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
            api.run(() => createAssignmentVariant({ assignmentId, body: {
              label: String(data.get('label')), capacity: Number(data.get('capacity')),
            } }, api.token), 'Вариант добавлен')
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
                            const { url } = await getSubmissionFile({ submissionId: s.id }, api.token);
                            if (!validSubmissionUrl(url)) {
                              throw Error('Некорректная ссылка');
                            }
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
                      {(['accepted', 'returned', 'rejected'] as const).map((state) => (
                        <button
                          key={state}
                          disabled={api.busy || s.state === state}
                          onClick={() => api.run(() => reviewSubmission({ submissionId: s.id, body: { state } }, api.token), 'Статус сдачи изменён')}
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
                api.run(() => createAssignmentGrade({ assignmentId, body: {
                  userId: Number(data.get('userId')),
                  resultType: 'score',
                  score: Number(data.get('score')),
                  comment: String(data.get('comment') ?? '').trim() || undefined,
                } }, api.token), 'Оценка сохранена')
              }
            >
              <label>
                Студент
                <select required name="userId" defaultValue={studentId}>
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
            <div key={g.id}>
              {owner && '№' + g.userId + ' · '}
              {g.score ?? (g.outcome === 'passed' ? 'Зачёт' : 'Незачёт')} {g.comment}
              {student && portalBase && threads && (
                <Appeal
                  thread={threads.find((t) => t.gradeId === g.id)}
                  api={api}
                  base={portalBase}
                  assignmentId={task.id}
                  gradeId={g.id}
                />
              )}
            </div>
          ))}
        </>
      )}
    </section>
  );
}

export function MaterialCard({ m }: { m: Material }) {
  return (
    <article className="announcement-item">
      <strong>{m.title}</strong>
      <p>{m.description}</p>
      {[m.fileUrl, m.sourceUrl].map(
        (url, i) =>
          url &&
          (/^https?:\/\//i.test(url) || /^\/study\/[a-z]+\.(pdf|pptx)$/.test(url)) && (
            <a key={i} href={url} target="_blank" rel="noreferrer">
              {i ? 'Источник' : 'Скачать файл'}
            </a>
          ),
      )}
    </article>
  );
}

export function CourseSearch({ api, courses, tasks, selectCourse, open }: {
  api: Api;
  courses: Course[];
  tasks?: Assignment[];
  selectCourse: (id: number) => void;
  open: (task: Assignment) => void;
}) {
  const [query, setQuery] = useState('');
  const term = query.trim();
  const key = term ? JSON.stringify(courses.map((course) => course.id)) : '';
  const materials = useData(api, key, async (signal) => {
    const rows: (Material & { course: Course })[] = [];
    for (const course of courses) {
      const items = await listCourseMaterialsForMember({ courseId:course.id }, api.token, signal);
      for (const item of items) rows.push({ ...item, course });
    }
    return rows;
  });
  if (!courses.length) return <p>Курсов нет</p>;
  const { found, assignments, resources } = searchCatalog(term, courses, tasks, materials);
  return (
    <div className="course-search">
      <label>
        <Search size={20} aria-hidden="true" />
        <input type="search" aria-label="Поиск по курсам, заданиям и материалам"
          placeholder="Курсы, задания, материалы" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {found.map((course) => (
        <button key={course.id} onClick={() => selectCourse(course.id)}>
          <BookOpen size={22} aria-hidden="true" />
          <span>{course.name}<small>{termName(course.termCode)}</small></span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      ))}
      {term && (
        <>
          {!!assignments?.length && <section className="surface"><Tasks items={assignments} open={open} /></section>}
          {resources?.map((item) => (
            <section key={item.course.id + '-' + item.id} className="surface">
              <small>{item.course.name}</small>
              <MaterialCard m={item} />
            </section>
          ))}
          {!api.error && (!resources || !assignments) && <p>Идёт поиск…</p>}
          {!api.error && !found.length && assignments?.length === 0 && resources?.length === 0 && <p>Ничего не найдено</p>}
        </>
      )}
    </div>
  );
}
