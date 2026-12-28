import { TeacherBack } from './TeacherBack';
import { RowArrow } from '../../../shared/ui/RowArrow';
import { freshness } from '../model/queryCache';
import { useState } from 'react';
import { createCourseAssignment, createCourseMaterial, getScheduleRange, listCourseMaterialsForMember,
  type Material } from '../../../shared/api/academic.generated';
import { Artwork } from '../../../shared/ui';
import { shiftDay } from '../model/calendar';
import { dateTime, useCachedData, useData, type Api, type Assignment, type Course, type Member } from '../model/learning';
import type { Work } from '../model/reviews';
import { termName } from '../model/termName';
import { ResourceIcon, materialInfo } from './CourseResources';
import { LessonArt } from './LessonArt';
import { Editor, MaterialCard, Notices } from './Learning';
import { audience, MaterialActions, MaterialAudience } from './TeacherEditors';
import { Quizzes } from './Portal';
import './teacher-course.css';

type Props = {
  api: Api;
  course: Course;
  groupId: number;
  userId: number;
  today: string;
  members?: Member[];
  works?: Work[];
  tasks?: Assignment[];
  creation?: 'task' | 'material' | 'test';
  materialsFirst: boolean;
  open: (task: Assignment) => void;
  back: () => void;
  journal: () => void;
};

const tabs = ['Материалы', 'Задания', 'Тесты', 'Группы', 'Экзамены'];

export function TeacherCourse({ api, course, groupId, userId, today, members, works, tasks, creation, materialsFirst, open, back, journal }: Props) {
  const [tab, select] = useState(creation === 'test' ? 'Тесты' : materialsFirst ? 'Материалы' : 'Задания');
  const [roster, showRoster] = useState(false);
  const [query, search] = useState('');
  const [materialId, view] = useState<number>();
  const [adding, add] = useState(!!creation);
  const owner = course.teacherUserId === userId;
  const { groupCode, id: courseId } = course;
  const students = members?.filter(m => m.role !== 'teacher');
  const visible = students?.filter(m => query.toLowerCase().trim().split(/\s+/).every(word =>
    (m.firstName + ' ' + m.lastName).toLowerCase().includes(word)));
  const materials = useCachedData(api, 'materials:' + courseId, freshness.materials, signal => listCourseMaterialsForMember({ courseId }, api.token, signal));
  const selected = materials?.find(item => item.id === materialId);
  const linked = materials?.find(item => item.id === selected?.linkedMaterialId);
  const assignments = tasks?.filter(t => t.courseId === courseId);
  const exams = useData(api, tab === 'Экзамены' ? groupCode + today : '', signal =>
    getScheduleRange({ groupCode, from: today, to: shiftDay(today, 90) }, api.token, signal));
  const session = exams?.filter(item => item.subject === course.name && /экзамен|консультац|пересдач|exam/i.test(item.lessonType ?? ''));
  const term = termName(course.termCode).split(' · ')[0];
  const loading = api.error ? null : <p role="status">Загрузка…</p>;
  const count = students && students.length + ' ' + studentWord(students.length);
  const quizzes = (training: boolean) => <Quizzes key={String(training)} api={api} groupId={groupId}
    base={`/portal/v1/groups/${groupId}/`} teacher userId={userId} members={members}
    canPublish={owner} subject={course.name} training={training} />;
  const goBack = () => {
    if (roster) showRoster(false);
    else if (materialId) view(undefined);
    else back();
  };
  return <div className="tc-detail">
    <header><TeacherBack onClick={goBack} />Курсы и группы</header>
    {roster ? <section>
      <h2>Состав группы {groupCode} <small>{students?.length} чел.</small></h2>
      <button className="tc-secondary" onClick={journal}>Журнал группы</button>
      <input type="search" aria-label="Найти студента" placeholder="Найти студента" value={query} onChange={e => search(e.target.value)} />
      {!visible ? loading : !visible.length ? <p>Студенты не найдены</p> :
        <ul>{visible.map(m => <li key={m.userId}>{m.firstName} {m.lastName}</li>)}</ul>}
    </section> : selected ? <section><MaterialCard m={selected} />
      {owner && <MaterialActions key={selected.id} api={api} material={selected} students={students} back={() => view(undefined)} />}
      {linked && <button className="tc-secondary"  onClick={() => view(linked.id)}>{linked.title}</button>}</section> : <>
      <section>
        <div className="tc-heading"><div><h1>{course.name}</h1><p>1 группа{count && ' · ' + count}</p><small>{term}</small></div>
          <LessonArt subject={course.name} /></div>
        <nav aria-label="Разделы курса">{tabs.map(name => <button key={name} aria-pressed={tab === name}
          onClick={() => { select(name); add(false); }}>{name}</button>)}</nav>
      </section>
      {tab === 'Группы' && <section><h2>Группы курса</h2>
        {owner && <details>
          <summary>Управление доступом</summary>
          {!materials ? loading : !materials.length ? <p>Материалов пока нет</p> : materials.map(item => (
            <button key={item.id} className="tc-entry" onClick={() => view(item.id)}>
              <span>{item.title}<small>{item.recipientIds ? 'Получателей · ' + item.recipientIds.length : 'Вся группа'}</small></span>
            </button>
          ))}
        </details>}
        <button className="tc-entry" onClick={() => showRoster(true)}><LessonArt subject={course.name} />
          <span>{groupCode}<small>{count}</small></span><RowArrow /></button>
      </section>}
      {tab === 'Тесты' && <section><h2>Тесты курса</h2>{quizzes(false)}</section>}
      {tab === 'Материалы' && <section><h2>Материалы курса</h2>
        {owner && <button className="tc-primary" aria-expanded={adding} onClick={() => add(!adding)}>Добавить материал</button>}
        {owner && adding && <Editor api={api} title="Опубликовать" submit={data => api.run(async () => {
          const file = data.get('file');
          if (!(file instanceof File) || !file.size) throw Error('Выберите непустой файл');
          await createCourseMaterial({ courseId, body: { title: String(data.get('title')).trim(),
            description: String(data.get('description')).trim() || undefined, materialType: 'lecture', recipientIds: audience(data)?.join(','), file } }, api.token);
          add(false);
        }, 'Материал опубликован')}>
          <label>Название<input name="title" required maxLength={255} pattern=".*\S.*" /></label>
          <label>Описание<textarea name="description" maxLength={20000} /></label>
          <MaterialAudience students={students} />
          <label>Файл PDF или DOCX до 10 МБ<input type="file" name="file" required accept=".pdf,.docx" /></label>
        </Editor>}
        {!materials ? loading : !materials.length ? <p>Материалов пока нет</p> : materials.map(m =>
          <button key={m.id} className="tc-entry" onClick={() => view(m.id)}>
            <ResourceIcon item={m} /><span>{m.title}<small>{materialInfo(m)}</small></span>
            <RowArrow /></button>)}
      </section>}
      {tab === 'Задания' && <section><h2>Задания курса</h2>
        {owner && <button className="tc-primary" aria-expanded={adding} onClick={() => add(!adding)}>Назначить задание</button>}
        {owner && adding && <AssignmentEditor api={api} courseId={courseId} tasks={assignments ?? []} done={() => add(false)} />}
        {!assignments ? loading : !assignments.length ? <p>Заданий пока нет</p> : assignments.map(task =>
          <button className="tc-entry" key={task.id} onClick={() => open(task)}>
            <Artwork name={task.assignmentType === 'lab' ? 'laboratory' : 'practice'} />
            <span>{task.title}{owner && works && students && <small>{works.filter(w => w.task.id === task.id).length} из {students.length} сдали</small>}
              <small>{task.state === 'draft' ? 'Черновик' : task.state === 'closed' ? 'Закрыто' : 'Назначено'}</small></span>
            <time>{dateTime(task.dueAt)}</time>
          </button>)}
      </section>}
      {tab === 'Экзамены' && <>
        <section className="tc-session"><h2>Сессия · {term}</h2>
          {!session ? loading : !session.length ? <p>Даты уточняются</p> : session.map(item =>
            <div key={item.id}>
              <strong>{item.lessonType}</strong>
              <p>{dateTime(item.date + 'T' + item.startsAt + '+03:00')}{item.room && ' · ' + item.room}</p>
            </div>)}
        </section>
        {materials && <Preparation prompts={course.examQuestions} api={api} courseId={courseId} materials={materials} owner={owner} />}
        <section><h2>Тренировочный тест</h2>{quizzes(true)}</section>
      </>}
      {tab === 'Материалы' && <details><summary>Объявления курса</summary><Notices api={api} courses={[course]} canPublish={owner} /></details>}
    </>}
  </div>;
}

function studentWord(n: number) {
  const form = new Intl.PluralRules('ru').select(n);
  return form === 'one' ? 'студент' : form === 'few' ? 'студента' : 'студентов';
}

function AssignmentEditor({ api, courseId, tasks, done }: { api: Api; courseId: number; tasks: Assignment[]; done: () => void }) {
  const [source, choose] = useState('');
  const task = tasks.find(t => String(t.id) === source);
  return <>
    <label>Выбор задания из базы<select value={source} onChange={e => choose(e.target.value)}>
      <option value="">Новое задание</option>
      {tasks.map(t => <option value={t.id} key={t.id}>{t.title}</option>)}
    </select></label>
    <Editor key={source} api={api} title="Назначить" submit={data => api.run(async () => {
      const type = data.get('type');
      await createCourseAssignment({ courseId, body: {
        title: String(data.get('title')).trim(), instructions: String(data.get('instructions')).trim(),
        assignmentType: type === 'lab' || type === 'test' ? type : 'other',
        dueAt: new Date(String(data.get('due')) + '+03:00').toISOString(),
        allowResubmission: data.has('repeat'), state: 'published',
      } }, api.token);
      done();
    }, 'Задание назначено')}>
      <label>Название<input name="title" defaultValue={task?.title} maxLength={255} required pattern=".*\S.*" /></label>
      <label>Условие<textarea name="instructions" defaultValue={task?.instructions} required maxLength={20000} /></label>
      <label>Тип<select name="type" defaultValue={task?.assignmentType}>
        <option value="lab">Лабораторная</option><option value="test">Тест</option><option value="other">Другое</option>
      </select></label>
      <label>Срок сдачи по Кирову<input type="datetime-local" name="due" required /></label>
      <label><input name="repeat" type="checkbox" defaultChecked={task?.allowResubmission} /> Разрешить повторную сдачу</label>
    </Editor>
  </>;
}

function Preparation({ api, courseId, materials, owner, prompts }: { prompts?: string[]; api: Api; courseId: number; materials: Material[]; owner: boolean }) {
  const [questions, edit] = useState(() => prompts?.map((q, i) => (i + 1) + '. ' + q).join('\n') ?? '');
  const [review, preview] = useState(false);
  const [source, choose] = useState('');
  const selected = materials.find(m => String(m.id) === source);
  const description = [questions.trim(), selected && 'Материал курса · ' + selected.title].filter(Boolean).join('\n\n');
  return <section><h2>Подготовка к экзамену</h2>
    {materials.filter(m => m.materialType === 'assessment').map(m => {
      const linked = materials.find(item => item.id === m.linkedMaterialId);
      return <div key={m.id}><MaterialCard m={m} />{linked && <MaterialCard m={linked} />}</div>;
    })}
    {owner && (review ? <>
      <h2>Вопросы к экзамену</h2><p>{description}</p>
      <button className="tc-primary" disabled={api.busy} onClick={() => api.run(async () => {
        await createCourseMaterial({ courseId, body: { materialType: 'assessment', title: 'Подготовка к экзамену', description: questions.trim(), linkedMaterialId: source || undefined } }, api.token);
        edit(''); choose(''); preview(false);
      }, 'Подготовка опубликована')}>Опубликовать</button>
      <button className="tc-secondary" disabled={api.busy} onClick={() => preview(false)}>Вернуться к черновику</button>
    </> : <>
      <label>Вопросы к экзамену<textarea value={questions} maxLength={19500} onChange={e => edit(e.target.value)} /></label>
      <label>Материалы курса<select value={source} onChange={e => choose(e.target.value)}>
        <option value="">Без материала</option>
        {materials.filter(m => m.materialType !== 'assessment').map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
      </select></label>
      <button className="tc-primary" disabled={!questions.trim()} onClick={() => preview(true)}>Проверить и опубликовать</button>
    </>)}
  </section>;
}
