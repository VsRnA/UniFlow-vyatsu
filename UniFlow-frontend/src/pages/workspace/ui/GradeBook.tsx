import { useEffect, useState, useRef } from 'react';
import { disciplines, semesters, statuses, type Subject } from '../model/grades';

export const gradeAsset = (name: string) => '/design-system/grades/' + name + '.svg';
const art = {
  database: ['Database'],
  english: ['EnglishTextbook'],
  algorithms: ['CubeConnectors', 'CubeLeft', 'CubeTop', 'CubeRight'],
  math: ['Mathematics'],
  physics: ['Physics'],
  programming: ['Programming'],
  laboratory: ['ChemistryFlask', 'LaboratoryTerminal'],
  practice: ['PracticalChecklist'],
  essay: ['EssayPage'],
  exam: ['Exam'],
};
export function GradeArt({ name, large = false }: { name: keyof typeof art; large?: boolean }) {
  return (
    <span aria-hidden className={'grade-art grade-art-' + name}>
      {art[name].map((part) => (
        <img key={part} src={gradeAsset((large ? 'Detail' : '') + part)} alt="" />
      ))}
    </span>
  );
}
export function SubjectResults({ subject, onBack }: { subject: Subject; onBack: () => void }) {
  const { exam, final, works } = subject;
  const type = final?.[0] === 'Зачтено' ? 'Зачёт' : 'Экзамен';
  return (
    <>
      <header className="grade-back">
        <button aria-label="Назад" onClick={onBack}>
          <img src={gradeAsset('ArrowLeft')} alt="" />
        </button>
        <span>Результаты</span>
        <strong>Результаты по дисциплине</strong>
      </header>
      <div className="grade-columns">
        <section className="grade-summary">
          <div>
            <h1>{subject.title}</h1>
            {subject.instructor}
            <small>ИТ-21 · 3 семестр · {type}</small>
          </div>
          <GradeArt name={subject.artwork} large />
        </section>
        <aside>
          {exam && (
            <div className="grade-next">
              <div>
                Ближайший экзамен
                <GradeArt name="exam" large />
              </div>
              <strong>{exam[0]}</strong>
              {exam[1]}
            </div>
          )}
          {final && (
            <>
              <div className="grade-final">
                Итог за семестр
                <div>
                  <strong>{final[0]}</strong>
                  {final[2]}
                </div>
              </div>
              <small>
                {type} · {final[1]} декабря · ВятГУ
              </small>
            </>
          )}
        </aside>
        <section className="grades-panel grade-works">
          <h2>
            Все работы<span>{works.length}</span>
          </h2>
          {works.map(([title, day, score, icon]) => (
            <div key={title} className="grade-work">
              <div>
                <GradeArt name={icon} large />
              </div>
              <span>
                {title}
                <small>{day} декабря</small>
              </span>
              <span className={'grades-credit-tag' + (score === 'На проверке' ? ' pending' : '')}>
                {score}
              </span>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
type ChoiceProps = { options: string[]; value: string; choose: (value: string) => void };
export function GradeChoice({
  options,
  value,
  choose,
  className,
  short = false,
}: ChoiceProps & { className: string; short?: boolean }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!anchor.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return (
    <div ref={anchor} className="grade-choice">
      <button className={className} aria-expanded={open} onClick={() => setOpen(!open)}>
        {short ? value.split(' · ')[0] : value}
        <img src={gradeAsset('ChevronDown')} alt="" />
      </button>
      {open && (
        <div className="grade-menu">
          {options.map((option) => (
            <button
              key={option}
              aria-pressed={option === value}
              onClick={() => {
                choose(option);
                setOpen(false);
              }}
            >
              {option}
              <img src={gradeAsset(option === value ? 'CheckboxButton' : 'CheckboxButton1')} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function GradeFilters({
  semester,
  setSemester,
  status,
  setStatus,
  discipline,
  setDiscipline,
  tab,
  setTab,
  mobile,
}: {
  semester: string;
  status: string;
  discipline: string;
  tab: string;
  mobile: boolean;
  setSemester: (s: string) => void;
  setStatus: (s: string) => void;
  setDiscipline: (s: string) => void;
  setTab: (s: string) => void;
}) {
  const [sheet, setSheet] = useState(false);
  const [draft, setDraft] = useState([discipline, status]);
  useEffect(() => {
    if (!sheet) return;
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape') setSheet(false);
    }
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [sheet]);
  const count = Number(status !== statuses[0]) + Number(discipline !== disciplines[0]);
  return (
    <section
      className={
        'grades-filters' +
        (mobile ? ' grades-filters--mobile' : '') +
        (tab === 'Экзамены' ? ' grades-filters--exams' : '')
      }
    >
      {mobile && <h1>Оценки и экзамены</h1>}
      <div className="grades-tabs">
        {['Оценки', 'Экзамены'].map((label) => (
          <button
            key={label}
            aria-pressed={label === tab}
            className={label === tab ? 'is-selected' : ''}
            onClick={() => setTab(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <GradeChoice
        options={semesters}
        value={semester}
        choose={setSemester}
        className="grades-semester"
        short={mobile}
      />
      {tab === 'Оценки' &&
        (mobile ? (
          <button
            className="grade-status grades-filter-button"
            onClick={() => {
              setDraft([discipline, status]);
              setSheet(true);
            }}
          >
            Фильтры{count ? ' · ' + count : ''}
          </button>
        ) : (
          <>
            <GradeChoice
              options={disciplines}
              value={discipline}
              choose={setDiscipline}
              className="grades-filter-button"
            />
            <GradeChoice
              options={statuses}
              value={status}
              choose={setStatus}
              className="grade-status grades-filter-button"
            />
          </>
        ))}
      {sheet && (
        <div className="grades-popover-backdrop" onClick={() => setSheet(false)}>
          <section
            role="dialog"
            aria-label="Фильтры"
            className="grades-filter-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              Фильтры<button onClick={() => setDraft([disciplines[0], statuses[0]])}>Сбросить</button>
            </header>
            {[disciplines, statuses].map((options, i) => (
              <select
                key={i}
                aria-label={i ? 'Статус' : 'Дисциплина'}
                value={draft[i]}
                onChange={(event) => setDraft(draft.map((s, j) => (i === j ? event.target.value : s)))}
              >
                {options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ))}
            <button
              onClick={() => {
                setDiscipline(draft[0]);
                setStatus(draft[1]);
                setSheet(false);
              }}
            >
              Показать результаты
            </button>
          </section>
        </div>
      )}
    </section>
  );
}
