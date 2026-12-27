import type { AttendanceToken } from '../../../shared/api/academic.generated';
import { useState } from 'react';
import { TeacherAttendance } from './TeacherAttendance';
import type { ScheduleItem } from '../../../entities/schedule';
import { useAttendance, type Api, type Member, type Session } from '../model/learning';
import { academicTerm } from '../model/terms';
import { dayLabel, universityTime } from '../model/calendar';
const labels: Record<string, string> = {
  present: 'Присутствует',
  absent: 'Отсутствует',
  claimed: 'Отметился',
};
export function Attendance({
  api,
  group,
  teacher,
  onScan,
  journal, showJournal, onJournal, initialTicket, onClosed, scheduleId, onTicket,
  lessons,
  members,
  userId,
}: {
  api: Api;
  group: string;
  teacher: boolean;
  journal?: boolean;
  showJournal?: (value: boolean) => void;
  scheduleId?: number;
  onTicket?: (ticket: AttendanceToken) => void;
  initialTicket?: AttendanceToken;
  onClosed?: () => void;
  onJournal?: () => void;
  onScan?: (session: Session) => void;
  lessons: ScheduleItem[];
  members: Member[];
  userId: number;
}) {
  const [localJournal, setLocalJournal] = useState(false);
  const history = useAttendance(api, group);
  if (!teacher) return <StudentAttendance onScan={onScan} history={history} />;
  return <TeacherAttendance journal={journal ?? localJournal} showJournal={showJournal ?? setLocalJournal} scheduleId={scheduleId} onTicket={onTicket} api={api} group={group} members={members} history={history}
    lessons={lessons.filter(item => item.teacherUserId === userId)} initialTicket={initialTicket} onClosed={onClosed} onJournal={onJournal} />;
}

function StudentAttendance({ onScan, history }: {
  onScan?: (session: Session) => void;
  history?: Session[];
}) {
  const today = universityTime(new Date()).day;
  const [term, setTerm] = useState(academicTerm(today));
  const [course, selectCourse] = useState('all');
  const [status, selectStatus] = useState('all');
  const [filtersOpen, showFilters] = useState(false);
  const [detail, selectDetail] = useState<number>();
  const semesters = [...new Set([term, ...(history ?? []).map(item => academicTerm(item.date))])].sort().reverse();
  const termItems = (history ?? []).filter(item => academicTerm(item.date) === term);
  const present = termItems.filter(item => item.mark === 'present').length;
  const absent = termItems.filter(item => item.mark === 'absent').length;
  const pending = termItems.filter(item => item.mark === 'claimed').length;
  const unmarked = termItems.filter(item => !item.mark).length;
  const known = present + absent;
  const courses = [...new Set(termItems.map(item => item.subject))].sort();
  const visible = termItems.filter(item => (course === 'all' || item.subject === course) && (status === 'all' || item.mark === status));
  const markText = (item: Session) => item.mark ? labels[item.mark] ?? item.mark : onScan && item.state === 'open' && Date.parse(item.closesAt) > Date.now() ? 'Отметиться' : 'Нет отметки';

  return <div className="student-attendance live-stack">
    <section className="student-home__section student-attendance-summary">
      <div className="student-attendance-summary__heading"><h2>Посещаемость</h2><span>{term.endsWith('-1') ? 'Осенний' : 'Весенний'} семестр</span></div>
      <div className="student-attendance-bar" aria-label={`${known} подтверждено, ${pending} на проверке, ${unmarked} без отметки`}>
        <i className="is-present" style={{ flex: present || 0.0001 }} />
        <i className="is-absent" style={{ flex: absent || 0.0001 }} />
        <i className="is-pending" style={{ flex: pending || 0.0001 }} />
        <i className="is-unmarked" style={{ flex: unmarked || 0.0001 }} />
      </div>
      <div className="student-attendance-legend">
        <span><i className="is-present"/>Присутствие<strong>{present}</strong></span>
        <span><i className="is-absent"/>Отсутствие<strong>{absent}</strong></span>
        <span><i className="is-pending"/>На проверке<strong>{pending}</strong></span>
        <span><i className="is-unmarked"/>Нет отметки<strong>{unmarked}</strong></span>
      </div>
      {!!history?.length && <small className="student-attendance-summary__note">По последним загруженным записям</small>}
    </section>
    <section className="student-home__section student-attendance-history">
      <header><h2>История отметок</h2><button className="attendance-filter-trigger" onClick={() => showFilters(true)}>Фильтры</button></header>
      {!history ? <p>Загрузка посещаемости…</p> : !visible.length ? <p>{termItems.length ? 'По выбранным фильтрам записей нет' : 'За выбранный семестр записей пока нет'}</p> : visible.map(item => (
        <button className="student-attendance-row" key={item.sessionId} onClick={() => {
            if (onScan && !item.mark && item.state === 'open' && Date.parse(item.closesAt) > Date.now()) onScan(item);
            else selectDetail(item.sessionId);
          }}>
          <small>{dayLabel(item.date)}</small>
          <span>{item.subject}<small>{item.startsAt.slice(0, 5)} · {markText(item)}</small></span>
          <b className={'attendance-mark attendance-mark--' + (item.mark || 'none')}>{markText(item)}</b>
        </button>
      ))}
    </section>
    {filtersOpen && <div className="attendance-sheet-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) showFilters(false); }}>
      <section className="attendance-sheet" role="dialog" aria-modal="true" aria-labelledby="attendance-filter-heading">
        <span className="attendance-sheet__handle" />
        <header><h2 id="attendance-filter-heading">Фильтры</h2><button onClick={() => { selectCourse('all'); selectStatus('all'); setTerm(academicTerm(today)); }}>Сбросить</button></header>
        <label><span>Семестр</span><select value={term} onChange={event => setTerm(event.target.value)}>{semesters.map(value => <option key={value} value={value}>{value.endsWith('-1') ? value.slice(0,4) + '/' + (Number(value.slice(0,4)) + 1) + ' · 1 семестр' : value.slice(0,4) + '/' + (Number(value.slice(0,4)) + 1) + ' · 2 семестр'}</option>)}</select></label>
        <label><span>Дисциплина</span><select value={course} onChange={event => selectCourse(event.target.value)}><option value="all">Все дисциплины</option>{courses.map(value => <option key={value}>{value}</option>)}</select></label>
        <label><span>Статус</span><select value={status} onChange={event => selectStatus(event.target.value)}><option value="all">Все статусы</option><option value="present">Присутствие</option><option value="absent">Отсутствие</option><option value="claimed">На проверке</option></select></label>
        <button className="attendance-sheet__apply" onClick={() => showFilters(false)}>Показать отметки</button>
      </section>
    </div>}
    {detail && <div className="attendance-detail-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) selectDetail(undefined); }}>
      <section className="attendance-detail" role="dialog" aria-modal="true" aria-label="Детали отметки">
        <button aria-label="Закрыть" onClick={() => selectDetail(undefined)}>×</button>
        {history?.filter(item => item.sessionId === detail).map(item => <><h2>{item.subject}</h2><p>{dayLabel(item.date)} · {item.startsAt.slice(0, 5)}</p><strong>{markText(item)}</strong></>)}
      </section>
    </div>}

  </div>;
}
