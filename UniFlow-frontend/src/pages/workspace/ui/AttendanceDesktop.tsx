import { useEffect, useState } from 'react';
import { ApiError } from '../../../shared/api/client';
import { getAttendanceHistory, type Session } from '../../../shared/api/academic.generated';
import type { ScheduleItem } from '../../../entities/schedule';
import type { Api } from '../model/learning';
import { academicTerm } from '../model/terms';
import { universityTime } from '../model/calendar';
import { LessonArt } from './LessonArt';
import { StudentDialog } from './StudentDialog';
import './attendance-desktop.css';

const marks = {
  present: 'Присутствие', absent: 'Отсутствие', claimed: 'На проверке', none: 'Нет отметки',
};
const range = (item: Pick<Session, 'startsAt' | 'endsAt'>) =>
  item.startsAt.slice(0, 5) + '–' + item.endsAt.slice(0, 5);
const clock = (iso: string) => universityTime(new Date(iso)).time.slice(0, 5);
const dateLabel = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(day).toLocaleDateString('ru-RU', { ...options, timeZone: 'UTC' });

function Badge({ mark }: Pick<Session, 'mark'>) {
  return <span className="att-badge" data-mark={mark ?? 'none'}>{marks[mark ?? 'none']}</span>;
}

export function AttendanceDetails({ item, close, help }: { item: Session; close: () => void; help?: () => void }) {
  let source = marks.none;
  if (item.mark === 'claimed') source = 'На проверке';
  else if (item.mark) source = 'Зафиксирована преподавателем';
  return <StudentDialog name="att-details" label={item.subject} close={close}>
    <h2>{item.subject}</h2>
    <Badge mark={item.mark} />
    <dl>
      <dt>Дата</dt><dd>{dateLabel(item.date, { day:'numeric', month:'long', year:'numeric' }).replace(/ г\.$/, '')}</dd>
      <dt>Время</dt><dd>{range(item)}</dd>
      <dt>Тип занятия</dt><dd>{item.lessonType || '—'}</dd>
      <dt>Преподаватель</dt><dd>{item.teacher || '—'}</dd>
      <dt>Место</dt><dd>{item.room || '—'}</dd>
      <dt>Отметка</dt><dd>{source}</dd>
    </dl>
    <p>Есть ошибка в записи? Уточните отметку у преподавателя или обратитесь за помощью.</p>
    {help && <button className="att-action" onClick={help}>Обратиться за помощью</button>}
    <button onClick={close}>Закрыть</button>
  </StudentDialog>;
}

type Props = {
  api: Api; group: string; day: string; time: string; name: string;
  lessons?: ScheduleItem[]; scan: (item: Session) => void; help: () => void;
};

function CurrentLesson({ lesson, session, scan, day, group, name }: Pick<Props, 'day' | 'group' | 'name' | 'scan'> & {
  lesson: ScheduleItem; session?: Session;
}) {
  const end = new Date(day + 'T' + lesson.endsAt + '+03:00');
  const minutes = Math.max(0, Math.ceil((end.getTime() - Date.now()) / 60000));
  const open = session && !session.mark && session.state === 'open' && Date.parse(session.closesAt) > Date.now();
  let title = 'Перекличка ещё не открыта';
  let note = 'Дождитесь QR-кода преподавателя';
  if (open) {
    title = 'QR-перекличка';
    note = 'Открыта до ' + clock(session.closesAt);
  } else if (session?.mark === 'claimed') {
    title = 'Отметка на проверке';
    note = session.markedAt ? 'Отправлена в ' + clock(session.markedAt) : marks.claimed;
  } else if (session?.mark === 'present') {
    title = 'Присутствие подтверждено';
    note = 'Преподаватель подтвердил отметку';
  } else if (session) {
    title = 'Перекличка закрыта';
    note = marks[session.mark ?? 'none'] + ' · Уточните у преподавателя';
  }
  return <section className="att-current">
    <div><h1>Привет, {name}!</h1>
      <small>{dateLabel(day, { weekday:'long', day:'numeric', month:'long' })} · {group}</small></div>
    <div className="att-lesson">
      <header><span className="att-badge" data-mark="present">Идёт сейчас</span>{minutes} мин до конца</header>
      <div className="att-info">
        <div><h3>{lesson.subject}</h3>{[lesson.teacher, lesson.lessonType].filter(Boolean).join(' · ')}</div>
        {/баз[аы] данных/i.test(lesson.subject)
          ? <img alt="" width="40" height="36" src="/design-system/attendance/database.svg" />
          : <LessonArt subject={lesson.subject} />}
        <div className="att-place"><span><img alt="" width="18" height="18" src="/design-system/assistant/clock.svg" />{range(lesson)}</span>{lesson.room}</div>
      </div>
      <footer aria-live="polite">
        <div>{title}<small data-mark={open ? 'present' : session?.mark}>{note}</small></div>
        {open && <button onClick={() => scan(session)}>Отметиться</button>}
      </footer>
    </div>
  </section>;
}

function Filter({ label, value, options, change }: {
  label: string; value: string; options: [string, string][]; change: (key: string) => void;
}) {
  const [opened, toggle] = useState(false);
  return <div className="att-filter" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) toggle(false);
  }} onKeyDown={event => {
    if (event.key === 'Escape') {
      toggle(false);
      event.currentTarget.querySelector('button')?.focus();
    }
  }}>
    <button aria-label={label + ': ' + options.find(([key]) => key === value)?.[1]}
      aria-expanded={opened} onClick={() => toggle(!opened)}>
      <span>{options.find(([key]) => key === value)?.[1]}</span>
      <img alt="" width="20" height="20" src="/design-system/study/down.svg" />
    </button>
    {opened && <div>{options.map(([key, text]) =>
      <button key={key} aria-pressed={key === value} onClick={() => { change(key); toggle(false); }}>
        {text}<img alt="" width="48" height="48" src={key === value
          ? '/design-system/attendance/selected.svg' : '/design-system/attendance/unchecked.svg'} />
      </button>)}</div>}
  </div>;
}

function Summary({ items }: { items: Session[] }) {
  const counts = Object.entries(marks).map(([key, label]) => ({
    key, label, count: items.filter(item => (item.mark ?? 'none') === key).length,
  }));
  return <section className="att-summary">
    <h2>Посещаемость за семестр</h2>
    <div className="att-bar">{counts.map(({ key, count }) => count > 0 &&
      <i key={key} data-mark={key} style={{ flex: count }} />)}</div>
    <div className="att-counts">{counts.map(({ key, label, count }) =>
      <div key={key}><i data-mark={key} />{label}<strong>{count}</strong></div>)}</div>
  </section>;
}

export function AttendanceDesktop({ api, lessons, time, help, ...props }: Props) {
  const { group, day } = props;
  const currentTerm = academicTerm(day);
  const [term, setTerm] = useState(currentTerm);
  const [subject, setSubject] = useState('');
  const [status, setStatus] = useState('');
  const [detail, select] = useState<number>();
  const [limit, setLimit] = useState(5);
  const [history, setHistory] = useState<Session[]>();
  const [hasPast, setHasPast] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = lessons?.find(item => item.startsAt <= time && time < item.endsAt);
  const currentId = current?.id;
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number | undefined;
    async function refresh() {
      try {
        const data = await getAttendanceHistory({ groupCode: group, term, includeOpen: true }, api.token, signal);
        if (!data.length && !currentId && term === currentTerm && !signal.aborted) {
          const past = await getAttendanceHistory({ groupCode: group }, api.token, signal);
          if (!signal.aborted) setHasPast(past.length > 0);
        }
        if (signal.aborted) return;
        setHistory(data);
        setFailed(false);
        if (currentId && term === currentTerm) timer = window.setTimeout(refresh, 15000);
      } catch (error) {
        if (signal.aborted) return;
        setFailed(true);
        if (error instanceof ApiError && error.status === 401) api.fail(error);
      }
    }
    setFailed(false);
    void refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [group, term, api.token, api.revision, currentId, currentTerm]);

  function reset(next = currentTerm) {
    if (term !== next) setHistory(undefined);
    setTerm(next);
    setSubject('');
    setStatus('');
    setLimit(5);
  }
  const lesson = term === currentTerm ? current : undefined;
  const session = history?.find(item => item.scheduleId === lesson?.id);
  const items = (history ?? []).filter(item => item.mark || item.state === 'closed' || Date.parse(item.closesAt) <= Date.now());
  const filtered = items.filter(item => (!subject || item.subject === subject) && (!status || (item.mark ?? 'none') === status));
  const selected = items.find(item => item.sessionId === detail);
  const error = failed || (!lessons && api.error);
  const loading = !history || !lessons;
  const empty = !hasPast && !items.length && !lesson && term === currentTerm;
  const terms: [string, string][] = [[currentTerm, 'За семестр']];
  let year = Number(currentTerm.slice(0, 4));
  let semester = Number(currentTerm.at(-1));
  for (let index = 1; index < 12; index++) {
    if (semester === 1) year--;
    semester = 3 - semester;
    terms.push([year + '-' + semester, year + '/' + (year + 1) + ' · ' + semester + ' семестр']);
  }
  if (error || loading || empty) return <div className="att-desktop"><section role="status">
    <h2>Посещаемость</h2>
    <div className="att-message">
      {error ? <><h2>Не удалось загрузить историю</h2><p>Проверьте подключение и повторите попытку.</p>
        <button className="att-action" onClick={api.retry}>Повторить</button></>
        : loading ? <><h2>Загружаем посещаемость</h2><p>Получаем актуальные записи.</p></>
        : <><h2>Пока нет записей</h2><p>Здесь появятся отметки с занятий.</p></>}
    </div>
  </section></div>;

  return <div className="att-desktop">
    <div className={lesson ? 'att-pair' : undefined}>
      {lesson && <CurrentLesson {...props} lesson={lesson} session={session} />}
      <Summary items={items} />
    </div>
    <section className="att-filters">
      <Filter label="Период" value={term} options={terms} change={reset} />
      <Filter label="Дисциплина" value={subject} options={[['', 'Все дисциплины'],
        ...Array.from(new Set(items.map(item => item.subject))).sort().map((name): [string,string] => [name,name])]}
        change={value => { setSubject(value); setLimit(5); }} />
      <Filter label="Статус" value={status} options={[['', 'Все статусы'], ...Object.entries(marks)]}
        change={value => { setStatus(value); setLimit(5); }} />
    </section>
    <section>
      <header><h2>История отметок</h2>
        {!!filtered.length && (subject || status || term !== currentTerm) && <button onClick={() => reset()}>Сбросить</button>}
      </header>
      {!filtered.length ? <div className="att-message">
        {items.length || term !== currentTerm ? <><h2>Ничего не найдено</h2><p>Измените фильтры или выберите другой период.</p>
          <button className="att-action" onClick={() => reset()}>Сбросить фильтры</button></>
          : <><h2>Пока нет записей</h2><p>Здесь появятся отметки с занятий.</p></>}
      </div> : <>
        <div className="att-row"><span>Дата</span><span>Время</span><span>Дисциплина</span><span>Преподаватель</span><span>Статус</span></div>
        {filtered.slice(0, limit).map(item => <button className="att-row" key={item.sessionId} onClick={() => select(item.sessionId)}>
          <span>{dateLabel(item.date, { day:'numeric', month:'short' })}</span><span>{range(item)}</span>
          <b>{item.subject}</b><span>{item.teacher || '—'}</span><Badge mark={item.mark} />
        </button>)}
        {filtered.length > limit && <button className="att-action" onClick={() => setLimit(limit + 5)}>Показать ещё</button>}
      </>}
    </section>
    {selected && <AttendanceDetails item={selected} close={() => select(undefined)} help={help} />}
  </div>;
}
