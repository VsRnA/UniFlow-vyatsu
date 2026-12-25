import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Artwork } from '../../../shared/ui';
import { groups, tasks, discipline, statusLabel, type Task } from '../model/tasks';
import './task-list.css';

function Modal({
  children,
  onClose,
  sheet = false,
}: {
  children: ReactNode;
  onClose: () => void;
  sheet?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      aria-labelledby="task-dialog-title"
      ref={ref}
      className={'task-ui task-modal ' + (sheet ? 'task-sheet' : '')}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div>{children}</div>
    </dialog>
  );
}
export function AssistantPaused({ onClose }: { onClose: () => void }) {
  return (
    <Modal onClose={onClose}>
      <h2 id="task-dialog-title">Помощник на паузе</h2>
      <div>
        У вас идёт тест. Помощник снова станет доступен, когда вы завершите попытку. Таймер продолжает
        идти.
      </div>
      <button className="task-action" onClick={onClose}>
        Понятно
      </button>
    </Modal>
  );
}
function TaskRow({ task, onClick }: { task: Task; onClick: () => void }) {
  return (
    <button className="task-row" onClick={onClick}>
      <span className="student-home__artwork">
        {task.icon === 'test' ? (
          <span className="task-quiz">
            <img src="/design-system/tasks/sheet.svg" alt="" />
            <img src="/design-system/tasks/check.svg" alt="" />
          </span>
        ) : (
          <Artwork name={task.icon} />
        )}
      </span>
      <span className="task-copy">
        {task.title}
        <small>{task.course}</small>
        <span className={'task-tag ' + task.tone}>{task.status}</span>
        {'info' in task && <small>Тест · {task.info}</small>}
      </span>
      <span className="task-date">
        {task.day} дек.<small>{task.time}</small>
      </span>
    </button>
  );
}
const empty = { course: '', status: '' };
type Filters = typeof empty;
function Fields({ value, change }: { value: Filters; change: (v: Filters) => void }) {
  return (
    <div className="task-fields">
      {(['course', 'status'] as const).map((key) => {
        const label = key === 'course' ? 'Все дисциплины' : 'Все статусы';
        return (
          <select
            key={key}
            aria-label={label}
            value={value[key]}
            onChange={(event) => change({ ...value, [key]: event.target.value })}
          >
            <option value="">{label}</option>
            {Array.from(new Set(tasks.map(key === 'course' ? discipline : statusLabel))).map(
              (option) => (
                <option key={option}>{option}</option>
              ),
            )}
          </select>
        );
      })}
    </div>
  );
}
function ActiveTest({ deadline, resume }: { deadline: number; resume: () => void }) {
  const [remaining, setRemaining] = useState(() => Math.ceil((deadline - Date.now()) / 1000));
  useEffect(() => {
    const timer = setInterval(
      () => setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
      1000,
    );
    return () => clearInterval(timer);
  }, [deadline]);
  return (
    <section className="task-active">
      <div>
        <span className="task-tag available">Тест начат</span>Осталось {Math.floor(remaining / 60)}:
        {String(remaining % 60).padStart(2, '0')}
      </div>
      <h2>Нормализация БД</h2>
      <span>Проектирование базы данных · 10 вопросов</span>
      <button className="task-action" onClick={resume}>
        Продолжить тест
      </button>
      <small>ИИ-помощник недоступен до завершения попытки</small>
    </section>
  );
}
export function TaskList({
  deadline,
  onStart,
  onAssignment,
  onOpen,
}: {
  deadline: number | null;
  onStart: () => void;
  onAssignment: () => void;
  onOpen: (title: string) => void;
}) {
  const [tab, setTab] = useState(deadline ? 'Тесты' : 'Все');
  const [filters, setFilters] = useState(empty);
  const [draft, setDraft] = useState<Filters | null>(null);
  const selected = Object.values(filters).filter(Boolean);
  const visible = tasks.filter(
    (task) =>
      (tab === 'Все' || (tab === 'Тесты') === (task.icon === 'test')) &&
      (!filters.course || filters.course === discipline(task)) &&
      (!filters.status || filters.status === statusLabel(task)),
  );
  const showActive = deadline && visible.some((task) => task.status === 'Доступен');
  const list = (indices: number[]) =>
    indices.map((index) => {
      const rows = visible.filter(
        (task) => task.group === index && !(deadline && task.status === 'Доступен'),
      );
      return rows.length ? (
        <section className="task-group" key={index}>
          <h2>
            {groups[index]}
            <span>{rows.length}</span>
          </h2>
          {rows.map((task) => (
            <TaskRow
              key={task.title}
              task={task}
              onClick={() => {
                if (task === tasks[0]) onAssignment();
                else if (task.status === 'Доступен') {
                  onStart();
                  setFilters(empty);
                  setTab('Тесты');
                  window.scrollTo(0, 0);
                } else onOpen(task.title);
              }}
            />
          ))}
        </section>
      ) : null;
    });
  const count = visible.length;
  return (
    <div className="task-ui task-list">
      <section className="task-tools">
        <div className="task-heading">
          <h1>Задания</h1>
          <button className="task-secondary" onClick={() => setDraft(filters)}>
            Фильтры{selected.length ? ' · ' + selected.length : ''}
          </button>
        </div>
        <div className="task-tabs">
          {['Все', 'Работы', 'Тесты'].map((label) => (
            <button key={label} aria-pressed={tab === label} onClick={() => setTab(label)}>
              {label}
            </button>
          ))}
        </div>
        <Fields value={filters} change={setFilters} />
        {!!selected.length && <small>{selected.join(' · ')}</small>}
      </section>
      {showActive && deadline && <ActiveTest deadline={deadline} resume={() => onOpen('Нормализация БД')} />}
      <div className="task-columns">
        <div>{list([0, 1])}</div>
        <div>
          {!!selected.length && (
            <section className="task-found">
              <h2>
                {count === 1
                  ? 'Найдено 1 задание'
                  : 'Найдено ' + count + (count >= 2 && count <= 4 ? ' задания' : ' заданий')}
              </h2>
              <span>
                {filters.course ? 'Выбрана дисциплина «' + filters.course + '»' : ''}
                {filters.status
                  ? (filters.course ? ' и статус' : 'Выбран статус') + ' «' + filters.status + '»'
                  : ''}
                .
              </span>
              <button className="task-secondary" onClick={() => setFilters(empty)}>
                Сбросить фильтры
              </button>
            </section>
          )}
          {list([2, 3, 4])}
        </div>
      </div>
      {!count && <small className="task-empty">Задания не найдены</small>}
      {draft && (
        <Modal sheet onClose={() => setDraft(null)}>
          <div className="task-heading">
            <h1 id="task-dialog-title">Фильтры</h1>
            <button onClick={() => setDraft(empty)}>Сбросить</button>
          </div>
          <Fields value={draft} change={setDraft} />
          <button
            className="task-action"
            onClick={() => {
              setFilters(draft);
              setDraft(null);
            }}
          >
            Показать задания
          </button>
        </Modal>
      )}
    </div>
  );
}
