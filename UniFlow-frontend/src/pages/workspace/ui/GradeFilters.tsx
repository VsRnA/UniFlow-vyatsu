import { useRef, useState } from 'react';

const statuses = ['Все статусы', 'Проверено', 'На проверке'];
export const defaultFilters = { subject: '', status: 0 };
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

export function GradeFilters({ filters, apply, names, term, terms, changeTerm, exams, mobile }: {
  filters: Filters; apply: (next: Filters) => void; names: string[]; term: string;
  terms: Option[]; changeTerm: (term: string) => void; exams: () => void; mobile: boolean;
}) {
  const [draft, edit] = useState(filters);
  const dialog = useRef<HTMLDialogElement>(null);
  const count = Number(!!filters.subject) + Number(!!filters.status);
  const fields = (state: Filters, update: typeof apply) => <>
    <Choice label="Дисциплина" value={state.subject} select={subject => update({ ...state, subject })}
      options={['', ...names].map(value => ({ value, label: value || 'Все дисциплины' }))} />
    <Choice label="Статус" value={String(state.status)} select={value => update({ ...state, status: Number(value) })}
      options={statuses.map((label, index) => ({ label, value: String(index) }))} />
  </>;
  return <section className="gb-panel gb-controls">
    {mobile && <h1>Оценки и экзамены</h1>}
    <div className="gb-tabs"><button disabled aria-pressed="true">Оценки</button><button onClick={exams}>Экзамены</button></div>
    <Choice label="Семестр" options={terms} value={term} select={changeTerm} shorten={mobile} />
    {mobile ? <>
      <button className="gb-filter" onClick={() => { edit(filters); dialog.current?.showModal(); }}>
        Фильтры{count > 0 && ' · ' + count}
      </button>
      <dialog ref={dialog} className="gb-sheet" aria-label="Фильтры" onClick={event => {
        if (event.target === event.currentTarget && event.clientY < event.currentTarget.getBoundingClientRect().top) dialog.current?.close();
      }}>
        <div><h2>Фильтры</h2><button onClick={() => edit(defaultFilters)}>Сбросить</button></div>
        {fields(draft, edit)}
        <button className="gb-apply" onClick={() => { apply(draft); dialog.current?.close(); }}>Показать результаты</button>
      </dialog>
    </> : <div className="gb-desktop-fields">{fields(filters, apply)}</div>}
  </section>;
}
