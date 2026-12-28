import { useState } from 'react';
import type { Assignment, Course } from '../model/learning';
import type { Work } from '../model/reviews';
import { FilterSheet } from './FilterSheet';

export const emptyReviewFilters = { query: '', course: '', task: '', decision: '' };
type Filters = typeof emptyReviewFilters;

type Props = {
  filters: Filters;
  update: (next: Filters) => void;
  courses?: Course[];
  tasks?: Assignment[];
  group: string;
  chooseGroup: () => void;
  tabs: { id: string; label: string; rows?: Work[] }[];
  active: string;
  select: (id: string) => void;
};

export function ReviewControls({ filters, update, courses, tasks, group, chooseGroup, tabs, active, select }: Props) {
  const [draft, setDraft] = useState<Filters | null>(null);
  const checked = active === 'checked';
  const count = [filters.query.trim(), filters.course, filters.task, checked && filters.decision].filter(Boolean).length;

  function fields(value: Filters, change: (next: Filters) => void) {
    return <>
      <input aria-label="Поиск работ" type="search" value={value.query}
        onChange={event => change({ ...value, query: event.target.value })} placeholder="Студент или задание" />
      {checked && <select aria-label="Решение" value={value.decision}
        onChange={event => change({ ...value, decision: event.target.value })}>
        <option value="">Все решения</option>
        <option value="accepted">Приняты</option>
        <option value="rejected">Отклонены</option>
      </select>}
      <div className="review-fields">
        <select aria-label="Курс" value={value.course}
          onChange={event => change({ ...value, course: event.target.value, task: '' })}>
          <option value="">Все курсы</option>
          {courses?.map(course => <option key={course.id} value={course.id}>{course.name}</option>)}
        </select>
        <button type="button" onClick={chooseGroup} aria-label={`Выбрать группу, сейчас ${group}`}>{group}</button>
        <select aria-label="Задание" value={value.task}
          onChange={event => change({ ...value, task: event.target.value })}>
          <option value="">Все задания</option>
          {tasks?.filter(task => !value.course || String(task.courseId) === value.course)
            .map(task => <option key={task.id} value={task.id}>{task.title}</option>)}
        </select>
      </div>
    </>;
  }

  return <>
    <section className="teacher-card review-controls">
      <div className="review-heading">
        <h2 className="review-title"><span>Очередь работ</span><span>Проверка работ</span></h2>
        <button aria-haspopup="dialog" onClick={() => setDraft(filters)}>Фильтры{count > 0 && ' · ' + count}</button>
      </div>
      <div className="review-tabs">
        {tabs.map(item => <button key={item.id} aria-pressed={active === item.id}
          onClick={() => select(item.id)}>{item.label} {item.rows?.length ?? '…'}</button>)}
      </div>
      <div className="review-inline">{fields(filters, update)}</div>
    </section>
    {draft && <FilterSheet action="Показать работы" reset={() => setDraft(emptyReviewFilters)}
      apply={() => update(draft)} close={() => setDraft(null)}>
      {fields(draft, setDraft)}
    </FilterSheet>}
  </>;
}
