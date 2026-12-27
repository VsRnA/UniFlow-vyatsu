import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { ScheduleItem } from '../../../entities/schedule';
import {
  closeAttendanceSession, correctAttendanceRecord, listAttendanceRecords, openScheduleAttendance,
  type AttendanceRecord, type AttendanceToken,
} from '../../../shared/api/academic.generated';
import { type Api, type Member, type Session } from '../model/learning';
import { universityTime } from '../model/calendar';
import { AttendanceRegister, CloseRollCall, ExportRegister, markLabels as labels } from './AttendanceRegister';
import './teacher-learning.css';

const time = (date: string) => universityTime(new Date(date)).time.slice(0, 5);

type Props = {
  api: Api;
  group: string;
  members: Member[];
  lessons: ScheduleItem[];
  history?: Session[];
  journal: boolean;
  showJournal: (value: boolean) => void;
  onTicket?: (ticket: AttendanceToken) => void;
  scheduleId?: number;
  initialTicket?: AttendanceToken;
  onClosed?: () => void;
  onJournal?: () => void;
};

export function TeacherAttendance({ api, group, members, lessons, history, journal, showJournal, onTicket, scheduleId, onJournal, initialTicket, onClosed }: Props) {
  const [ticket, setTicket] = useState<AttendanceToken | undefined>(initialTicket);
  const [selected, select] = useState(scheduleId === undefined ? initialTicket?.sessionId : undefined);
  const [focused, focus] = useState(scheduleId);
  const session = history?.find(row => selected !== undefined ? row.sessionId === selected : row.scheduleId === focused);
  const register = <AttendanceRegister api={api} group={group} members={members} sessions={history ?? []}
    select={id => { select(id); showJournal(false); }} grades={onJournal} />;
  useEffect(() => {
    if (!ticket) return;
    const timeout = window.setTimeout(() => setTicket(undefined), Math.max(0, Date.parse(ticket.closesAt) - Date.now()));
    return () => clearTimeout(timeout);
  }, [ticket]);

  if (!history) return api.error ? null : <p role="status">Загрузка посещаемости…</p>;
  if (journal) return register;
  if (session) return <RollCallRoster key={session.sessionId} api={api} session={session} members={members}
    group={group} ticket={ticket?.sessionId === session.sessionId ? ticket : undefined}
    onClosed={() => { if (ticket?.sessionId === session.sessionId) { setTicket(undefined); onClosed?.(); } }}
    onBack={() => { select(undefined); focus(undefined); }} onJournal={() => showJournal(true)} />;

  return <div className="teacher-register">
    <section>
      <h2>Сегодня</h2>
      {!lessons.some(item => !focused || item.id === focused) && <p>Нет назначенных занятий на сегодня.</p>}
      {lessons.filter(item => focused === undefined || item.id === focused).map(item => {
        const existing = history.find(row => row.scheduleId === item.id);
        return <button key={item.id} disabled={api.busy} onClick={() => {
          if (existing) return select(existing.sessionId);
          void api.run(async () => {
            const end = new Date(item.date + 'T' + item.endsAt + '+03:00');
            const closesAt = end.getTime() > Date.now() ? end.toISOString() : undefined;
            const value = await openScheduleAttendance({ scheduleId: item.id, body: { closesAt } }, api.token);
            setTicket(value);
            onTicket?.(value);
            select(value.sessionId);
          });
        }}>{item.startsAt.slice(0, 5)} · {item.subject} · {existing?.state === 'closed' ? 'Итоги' : existing ? 'К перекличке' : 'Открыть QR'}</button>;
      })}
    </section>
    {register}
  </div>;
}

function RollCallRoster({ api, session, group, members, ticket, onBack, onJournal, onClosed }: Omit<Props, 'history' | 'lessons' | 'journal' | 'showJournal'> & {
  session: Session;
  ticket?: AttendanceToken;
  onBack: () => void;
}) {
  const { sessionId } = session;
  const [records, setRecords] = useState<AttendanceRecord[]>();
  const [editing, edit] = useState<number>();
  const [saved, showSaved] = useState<{ id: number; state: 'present' | 'absent' }>();
  const [closing, confirmClose] = useState(false);
  const active = session.state === 'open' && Date.parse(session.closesAt) > Date.now();
  useEffect(() => {
    const controller = new AbortController();
    let timeout: number;
    async function refresh() {
      try {
        const rows = await listAttendanceRecords({ sessionId }, api.token, controller.signal);
        if (controller.signal.aborted) return;
        setRecords(rows);
        if (active) timeout = window.setTimeout(refresh, 8000);
      } catch (error) {
        if (!controller.signal.aborted) api.fail(error);
      }
    }
    void refresh();
    return () => { controller.abort(); window.clearTimeout(timeout); };
  }, [sessionId, api.token, api.revision, active, saved]);

  const marks = new Map(records?.map(row => [row.userId, row]));
  const students = members.filter(member => member.role === 'student' || member.role === 'leader')
    .map(member => ({ member, mark: marks.get(member.userId) }))
    .sort((a, b) => Number(b.mark?.state === 'claimed') - Number(a.mark?.state === 'claimed'));
  const count = (state: AttendanceRecord['state']) => students.filter(row => row.mark?.state === state).length;
  const date = new Date(session.date + 'T12:00:00').toLocaleDateString('ru', { day: 'numeric', month: 'long' });
  const absent = students.find(row => row.mark?.state === 'absent')?.member;
  const pending = students.find(row => row.mark?.state === 'claimed')?.member;
  const target = students.find(row => row.member.userId === editing);
  const correcting = target?.mark && target.mark.state !== 'claimed' ? target : undefined;
  const confirmed = students.find(row => row.member.userId === saved?.id);
  if (saved && confirmed) return <section className="teacher-card lesson-detail">
    <header><h2>Отметка сохранена</h2></header>
    <h3>{confirmed.member.firstName} {confirmed.member.lastName}</h3>
    <p>{labels[saved.state]} · Вручную</p>
    <p>{session.subject} · {group} · {date}</p>
    <button className="ar-primary" onClick={() => { showSaved(undefined); edit(undefined); api.retry(); }}>К перекличке</button>
    <button className="tc-secondary" onClick={() => { showSaved(undefined); edit(saved.id); }}>Изменить отметку</button>
  </section>;
  const closed = session.state === 'closed';
  return <div className="teacher-roster">
    {closing && <CloseRollCall api={api} session={session} group={group} present={count('present')}
      total={students.length} pending={count('claimed')} first={pending && pending.firstName + ' ' + pending.lastName}
      cancel={() => confirmClose(false)} close={() => {
        confirmClose(false);
        void api.run(async () => { await closeAttendanceSession({ sessionId }, api.token); onClosed?.(); });
      }} />}
    <section>
      <header><h2>{session.subject}</h2><button onClick={onJournal}>Журнал</button></header>
      <p>{[group, session.lessonType, date].filter(Boolean).join(' · ')}, {session.startsAt.slice(0, 5)}–{session.endsAt.slice(0, 5)}</p>
      {active && ticket && <QRCodeSVG className="teacher-qr" size={250} marginSize={4} bgColor="#ffffff" fgColor="#000000"
        value={sessionId + ':' + ticket.token} title="QR-код переклички" />}
      {closed ? <h2>Перекличка завершена</h2> : <p className="teacher-qr-caption">
        {!active ? 'Время отметки истекло' : (ticket ? 'QR открыт до ' : 'Отметка открыта до ') + time(session.closesAt)}
      </p>}
      {closed ? <>
        <p>{date} в {time(session.closesAt)}{session.teacher && ' · ' + session.teacher}</p>
        <ExportRegister api={api} group={group} members={members} sessions={[session]} />
        {absent && !correcting ? <>
          <p>{absent.firstName} {absent.lastName} · Отсутствовал</p>
          <button className="ar-primary" onClick={() => edit(absent.userId)}>Исправить отметку</button>
        </> : <button className="register-back" onClick={onBack}>Все занятия</button>}
      </> : <button className="register-action" disabled={api.busy || !records}
        onClick={() => confirmClose(true)}>Завершить перекличку</button>}
    </section>
    {correcting?.mark ? <section className="ar-edit">
      <h2>Исправить отметку</h2>
      <p>{correcting.member.firstName} {correcting.member.lastName} · {group} · {date}</p>
      <p>Текущая отметка: {labels[correcting.mark.state].toLowerCase()}</p>
      <form onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const reason = String(fields.get('reason')).trim();
        if (!reason) return;
        const state = fields.get('state');
        if (state !== 'present' && state !== 'absent') return;
        void api.run(() => correctAttendanceRecord({ sessionId, userId: correcting.member.userId,
          body: { state, reason } }, api.token), 'Отметка исправлена');
      }}>
        <label>Новая отметка<select name="state" defaultValue={correcting.mark.state === 'present' ? 'absent' : 'present'}>
          <option value="present" disabled={correcting.mark.state === 'present'}>{labels.present}</option>
          <option value="absent" disabled={correcting.mark.state === 'absent'}>{labels.absent}</option>
        </select></label>
        <label>Причина исправления<textarea name="reason" placeholder="Например, студент был на занятии, но не смог отсканировать QR-код." required maxLength={500}
          onChange={event => event.target.setCustomValidity(event.target.value.trim() ? '' : 'Укажите причину')} /></label>
        <p>В истории сохранятся автор, время и причина изменения.</p>
        <button className="ar-primary" disabled={api.busy}>Сохранить изменение</button>
        <button type="button" disabled={api.busy} onClick={() => edit(undefined)}>Отмена</button>
      </form>
    </section> : <section>
      <h2>Студенты · {students.length}</h2>
      {!records ? <p role="status">Загрузка отметок…</p> : !students.length ? <p>В группе пока нет студентов</p> : <>
        <p aria-live="polite">{count('present')} присутствуют · {count('absent')} {count('absent') === 1 ? 'отсутствует' : 'отсутствуют'}{pending && ' · ' + count('claimed') + ' на проверке'}</p>
        <div className="register-list">{students.map(({ member, mark }) => {
          const last = mark?.history.at(-1);
          const qr = mark?.history[0]?.state === 'claimed' && mark.history.length <= 2;
          return <div key={member.userId}>
            <button className="register-student" aria-expanded={editing === member.userId || mark?.state === 'claimed'}
              onClick={() => edit(editing === member.userId ? undefined : member.userId)}>
              <span>{member.firstName} {member.lastName}
                <small>{mark ? qr ? 'QR' : 'Вручную' : 'Нет отметки'}{last && ' · ' + time(last.createdAt)}</small>
              </span>
              <span className="register-label" data-mark={mark?.state}>{mark ? labels[mark.state] : 'Отметить'}</span>
            </button>
            {(mark?.state === 'claimed' || editing === member.userId) && <div className="register-actions">
              {(['present', 'absent'] as const).map(state => <button key={state} className="register-action"
                disabled={api.busy || state === mark?.state} onClick={async () => {
                  const ok = await api.run(() =>
                    correctAttendanceRecord({ sessionId, userId: member.userId, body: { state } }, api.token), '', !!mark);
                  if (ok && !mark) {
                    setRecords(undefined);
                    showSaved({ id: member.userId, state });
                  }
                }}>
                {labels[state]}
              </button>)}
            </div>}
          </div>;
        })}</div>
      </>}
    </section>}
  </div>;
}
