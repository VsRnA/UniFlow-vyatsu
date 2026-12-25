import { useEffect, useRef, useState } from 'react';
import './student-more.css';

export function ProfileButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="student-home__account">
      <button onClick={onClick}>
        <img src="/design-system/study/profile.svg" alt="" />
        <span>
          Мой профиль<small>Студент</small>
        </span>
        <img src="/design-system/study/more.svg" alt="" />
      </button>
    </div>
  );
}

const links = [
  ['Посещаемость', 'figma-mobile/clock', 'attendance'],
  ['Оценки и экзамены', 'figma-mobile/award', 'grades'],
  ['Обращения', 'figma-mobile/message-question'],
  ['Помощь и FAQ', 'study/info'],
  ['Настройки', 'figma-mobile/setting-2'],
];

export function MobileMore({
  onOpen,
  onNavigate,
}: {
  onOpen: (title: string) => void;
  onNavigate: (id: string) => void;
}) {
  return (
    <section className="more-menu">
      <h1>Ещё</h1>
      <ProfileButton onClick={() => onOpen('Мой профиль')} />
      <nav>
        {links.map(([label, icon, destination]) => (
          <button key={label} onClick={() => (destination ? onNavigate(destination) : onOpen(label))}>
            <img src={`/design-system/${icon}.svg`} alt="" />
            {label}
          </button>
        ))}
      </nav>
    </section>
  );
}

export function CurrentLesson({ onScan }: { onScan: () => void }) {
  return (
    <section className="attendance-lesson">
      <div className="lesson-now">
        <span className="mark present">Идёт сейчас</span>
        <span>13 мин до конца</span>
      </div>
      <div className="lesson-subject">
        <div>
          <h2>Базы данных</h2>Смирнова О. В. · Лекция
        </div>
        <img src="/design-system/artwork-database.svg" alt="" />
      </div>
      <div className="lesson-details">
        <span>
          <small>Время</small>10:10–11:40
        </span>
        <span>
          <small>Место</small>Корпус 1 · ауд. 304
        </span>
      </div>
      <div className="lesson-checkin">
        <span>
          QR-перекличка<small>Открыта до 11:40</small>
        </span>
        <button onClick={onScan}>Отметиться</button>
      </div>
    </section>
  );
}

const stats = [
  ['Присутствие', 24, 'present'],
  ['Отсутствие', 3, 'absent'],
  ['На проверке', 0, 'pending'],
  ['Нет отметки', 1, 'none'],
] as const;

const days = [
  { date: '23 декабря, среда', lessons: [['Английский язык', '08:30–10:00', 0]] },
  {
    date: '22 декабря, вторник',
    lessons: [
      ['Алгоритмы', '13:50–15:20', 1],
      ['Проектирование базы данных', '12:00–13:30', 0],
    ],
  },
  {
    date: '21 декабря, понедельник',
    lessons: [
      ['Компьютерные сети', '10:10–11:40', 3],
      ['Алгоритмы', '08:30–10:00', 0],
    ],
  },
] as const;

const subjects = [...new Set(days.flatMap((day) => day.lessons.map(([subject]) => subject)))];
type Filters = { subject: string; status: string };
const emptyFilters = { subject: '', status: '' };

function FilterForm({ initial, apply }: { initial: Filters; apply: (value: Filters) => void }) {
  const [subject, setSubject] = useState(initial.subject);
  const [status, setStatus] = useState(initial.status);
  return (
    <form
      className="attendance-filter"
      onSubmit={(event) => {
        event.preventDefault();
        apply({ subject, status });
      }}
    >
      <div>
        <h2>Фильтры</h2>
        <button type="button" onClick={() => apply(emptyFilters)}>
          Сбросить
        </button>
      </div>
      <div>
        <select aria-label="Период">
          <option>За семестр</option>
        </select>
        <select aria-label="Дисциплина" value={subject} onChange={(event) => setSubject(event.target.value)}>
          <option value="">Все дисциплины</option>
          {subjects.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select
          aria-label="Статус отметки"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">Все отметки</option>
          {stats.map(([label]) => (
            <option key={label}>{label}</option>
          ))}
        </select>
      </div>
      <button>Показать отметки</button>
    </form>
  );
}

function AbsenceDetails({ onHelp }: { onHelp: () => void }) {
  return (
    <form method="dialog" className="attendance-details">
      <h2>Алгоритмы</h2>
      <span className="mark absent">Отсутствие</span>
      <dl>
        {[
          ['Дата', '22 декабря 2026'],
          ['Время', '13:50–15:20'],
          ['Тип занятия', 'Лекция'],
          ['Преподаватель', 'Кузнецов Д. С.'],
          ['Место', 'Корпус 2, ауд. 215'],
          ['Отметка', 'Зафиксирована преподавателем'],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>Есть ошибка в записи? Уточните отметку у преподавателя или обратитесь за помощью.</p>
      <button type="button" onClick={onHelp}>
        Обратиться за помощью
      </button>
      <button>Закрыть</button>
    </form>
  );
}

export function MobileAttendance({ onOpen }: { onOpen: (title: string) => void }) {
  const [panel, setPanel] = useState<'filters' | 'absence' | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
  }, [panel]);
  const [filters, setFilters] = useState(emptyFilters);
  const visibleDays = days
    .map(({ date, lessons }) => ({
      date,
      rows: lessons.filter(
        ([subject, , status]) =>
          (!filters.subject || filters.subject === subject) &&
          (!filters.status || filters.status === stats[status][0]),
      ),
    }))
    .filter((day) => day.rows.length);
  return (
    <>
      <section className="attendance-summary">
        <div>
          <h1>Посещаемость</h1>За семестр
        </div>
        <div className="attendance-bar" />
        <div className="attendance-stats">
          {stats.map(([label, value, state]) => (
            <span key={label}>
              <img src={`/design-system/attendance/${state}.svg`} alt="" />
              <span>{label}</span>
              <b>{value}</b>
            </span>
          ))}
        </div>
      </section>
      <section className="attendance-history">
        <div>
          <h2>История отметок</h2>
          <button onClick={() => setPanel('filters')}>Фильтры</button>
        </div>
        {visibleDays.map(({ date, rows }) => (
          <article key={date}>
            <h3>{date}</h3>
            {rows.map(([subject, time, status]) => {
              const content = (
                <>
                  <span>
                    {subject}
                    <small>{time}</small>
                  </span>
                  <span className={`mark ${stats[status][2]}`}>{stats[status][0]}</span>
                </>
              );
              return status === 1 ? (
                <button key={time} onClick={() => setPanel('absence')}>
                  {content}
                </button>
              ) : (
                <div key={time}>{content}</div>
              );
            })}
          </article>
        ))}
        {!visibleDays.length && <p>Нет результатов</p>}
      </section>
      <dialog
        ref={dialog}
        className="attendance-sheet"
        aria-label={panel === 'filters' ? 'Фильтры' : 'Алгоритмы'}
        onClose={() => setPanel(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        {panel === 'filters' && (
          <FilterForm
            initial={filters}
            apply={(value) => {
              setFilters(value);
              dialog.current?.close();
            }}
          />
        )}
        {panel === 'absence' && (
          <AbsenceDetails
            onHelp={() => {
              dialog.current?.close();
              onOpen('Помощь и FAQ');
            }}
          />
        )}
      </dialog>
    </>
  );
}
