import { RowArrow } from '../../../shared/ui/RowArrow';
import { CourseTerm } from './CourseTerm';
import { useEffect, useState } from 'react';
import { createCourseForGroup, portalListQuizzes } from '../../../shared/api/academic.generated';
import { useData, type Api, type Assignment, type Course, type Member } from '../model/learning';
import { Editor } from './Learning';
import { LessonArt } from './LessonArt';
import { termName } from '../model/termName';
import './teacher-courses.css';

const plural = new Intl.PluralRules('ru');
function count(n: number, one: string, few: string, many: string) {
  const form = plural.select(n);
  return n + ' ' + (form === 'one' ? one : form === 'few' ? few : many);
}

type Props = {
  api: Api;
  membershipId: number;
  groupCode: string;
  courses: Course[];
  tasks?: Assignment[];
  members?: Member[];
  select: (id: number) => void;
};

export function TeacherCourses({ api, membershipId: groupId, groupCode, courses, tasks, members, select }: Props) {
  const [creating, setCreating] = useState(false);
  const [query, search] = useState('');
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 900px)');
    const reset = () => { if (!mobile.matches) search(''); };
    mobile.addEventListener('change', reset);
    return () => mobile.removeEventListener('change', reset);
  }, []);
  const quizzes = useData(api, courses.length ? 'course-quizzes-' + groupId : '',
    signal => portalListQuizzes({ groupId }, api.token, signal));
  const students = members?.filter(m => m.role === 'student' || m.role === 'leader').length;
  const words = query.trim().toLowerCase().split(/\s+/);
  const visible = courses.filter(c => words.every(word => (c.name + ' ' + c.groupCode).toLowerCase().includes(word)));
  const term = courses[0]?.termCode;
  const sameTerm = term && courses.every(c => c.termCode === term);

  return <section className="tc-list" aria-label="Курсы и группы">
    <header>
      <h2><span>Мои курсы{sameTerm && ' · ' + termName(term).split(' · ')[0]}</span><span>Курсы и группы</span></h2>
      <button className="tc-count" title="Создать курс" aria-expanded={creating || !courses.length}
        aria-label={count(visible.length, 'курс', 'курса', 'курсов') + '. Создать курс'}
        disabled={!courses.length} onClick={() => setCreating(!creating)}>
        {count(visible.length, 'курс', 'курса', 'курсов')}
      </button>
      <input type="search" aria-label="Найти дисциплину или группу" placeholder="Найти дисциплину или группу"
        value={query} onChange={event => search(event.target.value)} />
    </header>
    {(creating || !courses.length) && <Editor api={api} title="Создать курс" submit={data => api.run(() =>
      createCourseForGroup({ body: { groupCode, name: String(data.get('name')).trim(),
        termCode: String(data.get('term')).trim() || undefined } }, api.token), 'Курс создан')}>
      <label>Название курса<input name="name" required pattern=".*\S.*" maxLength={255} /></label>
      <CourseTerm />
    </Editor>}
    {visible.map(course => {
      const assignments = tasks?.filter(t => t.courseId === course.id && t.state !== 'draft').length;
      const tests = quizzes?.filter(q => !q.training && q.subject?.trim().toLowerCase() === course.name.trim().toLowerCase()).length;
      return <button className="tc-course" key={course.id} onClick={() => select(course.id)}>
        <span className="tc-row">
          {/баз[аы] данных/i.test(course.name)
            ? <span className="tc-database"><img src="/design-system/inbox/database.svg" alt="" /></span>
            : <LessonArt subject={course.name} />}
          <span><b>{course.name}</b><small>{termName(course.termCode).split(' · ')[0]} · 1 группа
            {students !== undefined && ' · ' + count(students, 'студент', 'студента', 'студентов')}</small></span>
          <RowArrow />
        </span>
        <span className="tc-tags">
          {course.materialCount !== undefined && <span>{count(course.materialCount, 'материал', 'материала', 'материалов')}</span>}
          <span>{assignments === undefined ? '…' : count(assignments, 'задание', 'задания', 'заданий')} · {tests === undefined ? '…' : count(tests, 'тест', 'теста', 'тестов')}</span>
        </span>
      </button>;
    })}
    {!visible.length && <p role="status">{courses.length ? 'Курсы не найдены' : 'Курсы для группы пока не созданы.'}</p>}
  </section>;
}
