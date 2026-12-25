import { useRef, useState } from 'react';
import { Artwork } from '../../../shared/ui';
import './student-assignment.css';

const statuses = {
  ordinary: 'К сдаче',
  choice: 'К сдаче',
  modal: 'К сдаче',
  selected: 'К сдаче',
  ready: 'Не отправлена',
  review: 'На проверке',
  graded: 'Проверено',
  revision: 'На доработку',
  expired: 'Срок истёк',
  resubmit: 'На доработку',
};
export type AssignmentState = keyof typeof statuses;

export function initialAssignment() {
  const state = new URLSearchParams(location.search).get('assignment');
  return state && Object.hasOwn(statuses, state) ? (state as AssignmentState) : null;
}

const variants = [
  'Информационная система библиотеки',
  'База данных интернет-магазина',
  'Учёт студентов университета',
];
const icon = (name: string) => '/design-system/assignment/' + name + '.svg';
const documentIcon = '/design-system/study/slides.svg';
type Open = (title: string) => void;

function Overview({ expired }: { expired: boolean }) {
  return (
    <section className="sa-card sa-overview">
      <div className="sa-summary">
        <div>
          <b>Базы данных</b>
          <h1>Лабораторная работа № 4</h1>Проектирование реляционной БД
        </div>
        <Artwork name="laboratory" />
      </div>
      <div className="sa-facts">
        {[
          ['clock', 'Срок сдачи', expired ? '23 дек., 23:59' : '25 дек., 23:59'],
          ['award', 'Максимальный балл', '10 баллов'],
          ['profile', 'Преподаватель', 'Смирнова О. В.'],
        ].map(([img, label, value]) => (
          <div key={label}>
            <img src={icon(img)} alt="" />
            <span>
              {label}
              <b>{value}</b>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Details({ onOpen }: { onOpen: Open }) {
  return (
    <div className="sa-stack sa-details">
      <section className="sa-card sa-tight">
        <h2>Описание задания</h2>
        <p>Спроектируйте реляционную базу данных для выбранной предметной области.</p>
        <p>
          1. Постройте ER-диаграмму.
          <br />
          2. Нормализуйте таблицы до третьей нормальной формы.
          <br />
          3. Подготовьте SQL-скрипт и отчёт с результатами.
        </p>
        <h3>Критерии оценивания</h3>
        <p className="sa-muted">
          Структура БД — 4 балла · Нормализация — 3 балла · SQL-запросы — 3 балла.
        </p>
      </section>
      <section className="sa-card sa-materials">
        <h2>Материалы к заданию</h2>
        {[
          ['Методические указания', 'PDF · 2,4 МБ'],
          ['Шаблон отчёта', 'DOCX · 148 КБ'],
        ].map(([name, size]) => (
          <button key={name} onClick={() => onOpen(name)}>
            <span>
              <img src={documentIcon} alt="" />
            </span>
            <span>
              <h3>{name}</h3>
              <small>{size}</small>
            </span>
            <h2>→</h2>
          </button>
        ))}
      </section>
    </div>
  );
}

function VariantPicker({
  close,
  confirm,
}: {
  close: () => void;
  confirm: (value: number) => void;
}) {
  const [selected, select] = useState(2);
  return (
    <dialog
      className="sa-picker"
      aria-labelledby="variant-title"
      ref={(el) => {
        if (el && !el.open) {
          el.showModal();
          el.focus();
        }
      }}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="sa-card">
        <div className="sa-row">
          <h1 id="variant-title">Выберите вариант</h1>
          <button aria-label="Закрыть" onClick={close}>
            <img src={icon('close')} alt="" />
          </button>
        </div>
        <p className="sa-muted">Выберите один из доступных вариантов задания.</p>
        {variants.map((name, i) => (
          <button
            key={name}
            className="sa-option"
            disabled={i === 2}
            aria-pressed={selected === i + 1}
            onClick={() => select(i + 1)}
          >
            <span>
              <h3>Вариант {i + 1}</h3>
              <span className="sa-muted">{name}</span>
              <small>{['2 свободных места', '3 свободных места', 'Нет свободных мест'][i]}</small>
            </span>
            {selected === i + 1 ? <img src={icon('radio')} alt="" /> : <i />}
          </button>
        ))}
        <button className="sa-action" onClick={() => confirm(selected)}>
          Подтвердить вариант {selected}
        </button>
      </div>
    </dialog>
  );
}

function Feedback({ graded }: { graded: boolean }) {
  return (
    <div className="sa-box sa-tight">
      <b>Комментарий преподавателя</b>
      {graded
        ? 'Работа выполнена хорошо. Есть замечания к нормализации таблиц.'
        : 'Исправьте связи между таблицами и приложите обновлённую ER-диаграмму.'}
      <small>Смирнова О. В. · 24 дек., 16:20</small>
    </div>
  );
}

function sampleFiles(repeat: boolean) {
  return [
    { name: repeat ? 'Отчёт_4_версия_2.pdf' : 'Отчёт_4.pdf', size: 'PDF · 1,8 МБ' },
    { name: repeat ? 'queries_v2.sql' : 'queries.sql', size: 'SQL · 128 КБ' },
  ];
}

function Submission({ initial, onOpen }: { initial: AssignmentState; onOpen: Open }) {
  const [state, setState] = useState(initial);
  const [variant, setVariant] = useState(initial === 'ordinary' ? 0 : 2);
  const choosing = state === 'choice' || state === 'modal';
  const repeat = state === 'resubmit';
  const editing = state === 'ready' || repeat;
  const submitted = ['review', 'graded', 'revision'].includes(state);
  const [files, setFiles] = useState(() => (editing || submitted ? sampleFiles(repeat) : []));
  const [comment, setComment] = useState(
    repeat
      ? 'Исправила связи и обновила ER-диаграмму.'
      : editing || submitted
        ? 'Прикрепила отчёт и SQL-скрипт.'
        : '',
  );
  const input = useRef<HTMLInputElement>(null);
  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    setFiles([
      ...files,
      ...Array.from(list, (file) => ({
        name: file.name,
        size:
          file.name.split('.').pop()?.toUpperCase() + ' · ' + Math.ceil(file.size / 1024) + ' КБ',
      })),
    ]);
    if (!repeat) setState('ready');
  }
  const version = variant > 0 && (
    <div className="sa-box">
      <b>Вариант {variant}</b>
      <small>{variants[variant - 1]}</small>
    </div>
  );
  return (
    <div className="sa-stack">
      <section className={'sa-card sa-work ' + (editing ? 'sa-tight' : '')} data-state={state}>
        <div className="sa-row">
          <h2>Моя работа</h2>
          <small className="sa-badge">{statuses[state]}</small>
        </div>
        {choosing && (
          <>
            <p className="sa-muted">Сначала выберите вариант задания.</p>
            <h3>Вариант задания</h3>
            <button className="sa-option" onClick={() => setState('modal')}>
              <span>
                <h3>Вариант не выбран</h3>
                <span className="sa-muted">Выберите из доступных вариантов</span>
              </span>
              <i />
            </button>
            <button className="sa-action" onClick={() => setState('modal')}>
              Выбрать вариант
            </button>
            <small className="sa-hint">После выбора можно прикрепить файлы.</small>
            {state === 'modal' && (
              <VariantPicker
                close={() => setState('choice')}
                confirm={(n) => {
                  setVariant(n);
                  setState('selected');
                }}
              />
            )}
          </>
        )}
        {state === 'expired' && (
          <>
            <p className="sa-error">Срок сдачи закончился 23 дек. в 23:59. Работа не отправлена.</p>
            <div className="sa-box">
              <b>Приём работ закрыт</b>
              <p className="sa-muted">
                Если преподаватель разрешит позднюю сдачу, здесь появится форма отправки.
              </p>
            </div>
          </>
        )}
        {state === 'review' && (
          <>
            <p className="sa-muted">Отправлено 24 декабря, 14:32</p>
            <div className="sa-box sa-success">
              <b>Работа успешно отправлена</b>
              <small>Ожидайте результата проверки.</small>
            </div>
          </>
        )}
        {state === 'graded' && (
          <>
            <p className="sa-muted">Проверено 24 декабря, 16:20</p>
            <div className="sa-box sa-success sa-tight">
              <b>Результат проверки</b>
              <div className="sa-score">
                <strong>8</strong> / 10 баллов
              </div>
            </div>
            <Feedback graded />
          </>
        )}
        {state === 'revision' && (
          <>
            <p className="sa-muted">Преподаватель вернул работу</p>
            <Feedback graded={false} />
            <b className="sa-warning">Повторная сдача до 28 дек., 23:59</b>
            <button
              className="sa-action"
              onClick={() => {
                setState('resubmit');
                setFiles(sampleFiles(true));
                setComment('Исправила связи и обновила ER-диаграмму.');
              }}
            >
              Доработать работу
            </button>
          </>
        )}
        {submitted && (
          <>
            {version}
            <h3>Отправленные файлы</h3>
            {files.map(({ name, size }, index) => (
              <button className="sa-file" key={index} onClick={() => onOpen(name)}>
                <img src={documentIcon} alt="" />
                <span>
                  <b>{name}</b>
                  <small>{size}</small>
                </span>
                <img src={icon('right')} alt="" />
              </button>
            ))}
            {comment && (
              <>
                <b>Комментарий</b>
                <p className="sa-muted">{comment}</p>
              </>
            )}
            {state === 'review' && (
              <button className="sa-action secondary" onClick={() => setState('ready')}>
                Отправить новую версию
              </button>
            )}
          </>
        )}
        {(editing || state === 'ordinary' || state === 'selected') && (
          <>
            {repeat ? (
              <>
                <Feedback graded={false} />
                <div className="sa-box">
                  <b>Предыдущая версия · 24 дек., 14:32</b>
                  <small>Отчёт_4.pdf · queries.sql</small>
                  <small className="sa-warning">Повторная сдача до 28 дек., 23:59</small>
                  <small>
                    Вариант {variant} · {variants[variant - 1]}
                  </small>
                </div>
              </>
            ) : (
              <>
                <p className="sa-muted">
                  {editing
                    ? 'Файлы прикреплены, но работа ещё не отправлена.'
                    : (variant ? 'Вариант выбран. ' : '') + 'Прикрепите выполненную работу.'}
                </p>
                {version}
              </>
            )}
            <input
              type="file"
              multiple
              hidden
              ref={input}
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = '';
              }}
            />
            {files.map(({ name, size }, index) => (
              <div className="sa-file sa-box" key={index}>
                <img src={documentIcon} alt="" />
                <span>
                  <b>{name}</b>
                  <small>{size}</small>
                </span>
                <button
                  aria-label={'Удалить ' + name}
                  onClick={() => {
                    setFiles(files.filter((_, i) => i !== index));
                    if (files.length === 1 && !repeat) setState(variant ? 'selected' : 'ordinary');
                  }}
                >
                  <img src={icon('close')} alt="" />
                </button>
              </div>
            ))}
            {files.length ? (
              <button className="sa-add" onClick={() => input.current?.click()}>
                Добавить файл
              </button>
            ) : (
              <button
                className="sa-upload"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(e.dataTransfer.files);
                }}
                onClick={() => input.current?.click()}
              >
                <img src={icon('clip')} alt="" />
                <b>Прикрепить файлы</b>
                <small>Выберите файлы или перетащите их сюда</small>
              </button>
            )}
            <label htmlFor="sa-comment">
              <b>Комментарий</b>
            </label>
            <textarea
              id="sa-comment"
              placeholder="Комментарий преподавателю (необязательно)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button
              className="sa-action"
              disabled={!files.length}
              onClick={() => setState('review')}
            >
              {repeat ? 'Отправить новую версию' : 'Сдать работу'}
            </button>
          </>
        )}
      </section>
      {state === 'graded' && (
        <section className="sa-card sa-tight">
          <h2>Согласны с оценкой?</h2>
          <div className="sa-row">
            <button className="sa-action secondary" onClick={() => onOpen('Согласна с оценкой')}>
              Согласна
            </button>
            <button className="sa-action" onClick={() => onOpen('Не согласна с оценкой')}>
              Не согласна
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export function StudentAssignment({
  initial,
  onBack,
  onOpen,
}: {
  initial: AssignmentState;
  onBack: () => void;
  onOpen: Open;
}) {
  return (
    <div className="sa">
      <header>
        <button aria-label="Назад" onClick={onBack}>
          <img src={icon('back')} alt="" />
        </button>
        Задание
      </header>
      <div className="sa-scroll">
        <Overview expired={initial === 'expired'} />
        <div className={'sa-columns ' + (initial === 'ordinary' ? 'sa-ordinary' : '')}>
          <Details onOpen={onOpen} />
          <Submission initial={initial} onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}
