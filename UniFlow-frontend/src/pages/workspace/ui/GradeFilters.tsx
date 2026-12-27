import { FilterSheet } from './FilterSheet';
import { useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

const allStatuses = { value: '', label: 'Все статусы' };
const statuses = {
  grades: [allStatuses, { value: 'checked', label: 'Проверено' }, { value: 'pending', label: 'На проверке' }],
  exams: [allStatuses, { value: 'upcoming', label: 'Предстоящие' }, { value: 'past', label: 'Прошедшие' }],
};
export const defaultFilters = { subject: '', status: '' };
type Filters = typeof defaultFilters;
type Option = { value: string; label: string };

function Choice({ label, options, value, select, shorten }: {
  label: string; options: Option[]; value: string; select: (value: string) => void; shorten?: boolean;
}) {
  const [open, show] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = options.find(o => o.value === value)?.label ?? options[0].label;
  return <div className="gb-choice" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) show(false);
  }} onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      show(false);
      trigger.current?.focus();
    }
  }}>
    <button ref={trigger} aria-expanded={open} aria-label={label + ': ' + current} onClick={event => { event.currentTarget.focus(); show(!open); }}>
      <span>{shorten ? current.split(' · ')[0] : current}</span>
      <img src="/design-system/grades/ChevronDown.svg" alt="" />
    </button>
    {open && <div className="gb-options" role="group" aria-label={label}>
      {options.map(o => <button key={o.value} aria-pressed={value === o.value}
        onMouseDown={event => event.preventDefault()} onClick={() => {
          select(o.value);
          show(false);
          trigger.current?.focus();
        }}>{o.label}<img alt="" src={value === o.value ? '/design-system/grades/CheckboxButton.svg' : '/design-system/grades/CheckboxButton1.svg'} /></button>)}
    </div>}
  </div>;
}

export function GradeFilters({ filters, apply, names, term, terms, changeTerm, tab, changeTab, onBack, mobile }: {
  filters: Filters; apply: (next: Filters) => void; names: string[]; term: string;
  terms: Option[]; changeTerm: (term: string) => void; tab: 'grades' | 'exams';
  changeTab: (tab: 'grades' | 'exams') => void; onBack: () => void; mobile: boolean;
}) {
  const [draft, edit] = useState<Filters | null>(null);
  const count = Number(!!filters.subject) + Number(!!filters.status);
  const subjects = ['', ...names].map(value => ({ value, label: value || 'Все дисциплины' }));
  return <section className="gb-panel gb-controls">
    {mobile && <div className="gb-title">
      <button aria-label="Назад" onClick={onBack}><ArrowLeft size={20} /></button>
      <h1>Оценки и экзамены</h1>
    </div>}
    <div className="gb-tabs">
      <button disabled={tab === 'grades'} aria-pressed={tab === 'grades'} onClick={() => changeTab('grades')}>Оценки</button>
      <button disabled={tab === 'exams'} aria-pressed={tab === 'exams'} onClick={() => changeTab('exams')}>Экзамены</button>
    </div>
    <Choice label="Семестр" options={terms} value={term} select={changeTerm} shorten={mobile} />
    {mobile ? <>
      <button className="gb-filter" aria-haspopup="dialog" onClick={() => edit(filters)}>
        Фильтры{count > 0 && ' · ' + count}
      </button>
      {draft && <FilterSheet action={tab === 'exams' ? 'Показать экзамены' : 'Показать результаты'}
        reset={() => edit(defaultFilters)} apply={() => apply(draft)} close={() => edit(null)}>
        <select aria-label="Дисциплина" value={draft.subject} onChange={event => edit({ ...draft, subject: event.target.value })}>
          {subjects.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <select aria-label="Статус" value={draft.status} onChange={event => edit({ ...draft, status: event.target.value })}>
          {statuses[tab].map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </FilterSheet>}
    </> : <div className="gb-desktop-fields">
      <Choice label="Дисциплина" options={subjects} value={filters.subject} select={subject => apply({ ...filters, subject })} />
      <Choice label="Статус" options={statuses[tab]} value={filters.status} select={status => apply({ ...filters, status })} />
    </div>}
  </section>;
}
