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
const time = (date: string) => universityTime(new Date(date)).time.slice(0, 5);

type Props = {
  api: Api;
  group: string;
  members: Member[];
  lessons: ScheduleItem[];
  history?: Session[];
  onTicket?: (ticket: AttendanceToken) => void;
  scheduleId?: number;
  initialTicket?: AttendanceToken;
  onClosed?: () => void;
  onJournal?: () => void;
};

export function TeacherAttendance({ api, group, members, lessons, history, onTicket, scheduleId, onJournal, initialTicket, onClosed }: Props) {
  const [ticket, setTicket] = useState<AttendanceToken | undefined>(initialTicket);
  const [selected, select] = useState(scheduleId && initialTicket?.scheduleId !== scheduleId ? undefined : initialTicket?.sessionId);
  const [journal, showJournal] = useState(false);
  const [focused, focus] = useState(scheduleId);
  const session = history?.find(row => selected !== undefined ? row.sessionId === selected : row.scheduleId === focused);
  const register = <AttendanceRegister api={api} group={group} members={members} sessions={history ?? []}
    select={id => { select(id); showJournal(false); }} grades={onJournal} />;
  useEffect(() => {
    if (!ticket) return;
    const timeout = window.setTimeout(() => setTicket(undefined), Math.max(0, Date.parse(ticket.closesAt) - Date.now()));
    return () => clearTimeout(timeout);
  }, [ticket]);

  if (!history) return <p role="status">Загрузка посещаемости…</p>;
  if (journal) return register;
  if (session) return <RollCallRoster key={session.sessionId} api={api} session={session} members={members}
    group={group} ticket={ticket?.sessionId === selected ? ticket : undefined}
    onClosed={() => { setTicket(undefined); onClosed?.(); }}
    onBack={() => { select(undefined); focus(undefined); }} onJournal={() => showJournal(true)} />;

  return <div className="teacher-register">
    <section>
      <h2>Сегодня</h2>
      {!lessons.some(item => !focused || item.id === focused) && <p>Нет назначенных занятий на сегодня.</p>}
      {lessons.filter(item => focused === undefined || item.id === focused).map(item => {
        const open = history.find(row => row.scheduleId === item.id && row.state === 'open');
        return <button key={item.id} disabled={api.busy} onClick={() => {
          if (open) return select(open.sessionId);
          void api.run(async () => {
            const value = await openScheduleAttendance({ scheduleId: item.id, body: {} }, api.token);
            setTicket(value);
            onTicket?.(value);
            select(value.sessionId);
          });
        }}>{item.startsAt.slice(0, 5)} · {item.subject} · {open ? 'К перекличке' : 'Открыть QR'}</button>;
      })}
    </section>
    {register}
  </div>;
}

function RollCallRoster({ api, session, group, members, ticket, onBack, onJournal, onClosed }: Omit<Props, 'history' | 'lessons'> & {
  session: Session;
  ticket?: AttendanceToken;
  onBack: () => void;
}) {
  const { sessionId } = session;
  const [records, setRecords] = useState<AttendanceRecord[]>();
  const [editing, edit] = useState<number>();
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
  }, [sessionId, api.token, api.revision, active]);

  const marks = new Map(records?.map(row => [row.userId, row]));
  const students = members.filter(member => member.role === 'student' || member.role === 'leader')
    .map(member => ({ member, mark: marks.get(member.userId) }))
    .sort((a, b) => Number(b.mark?.state === 'claimed') - Number(a.mark?.state === 'claimed'));
  const count = (state: AttendanceRecord['state']) => students.filter(row => row.mark?.state === state).length;
  const date = new Date(session.date + 'T12:00:00').toLocaleDateString('ru', { day: 'numeric', month: 'long' });
  const pending = students.find(row => row.mark?.state === 'claimed')?.member;
  const target = students.find(row => row.member.userId === editing);
  const correcting = target?.mark && target.mark.state !== 'claimed' ? target : undefined;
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
      {active && ticket && <QRCodeSVG className="teacher-qr" size={250} marginSize={0}
        value={sessionId + ':' + ticket.token} title="QR-код переклички" />}
      <p className="teacher-qr-caption">{session.state === 'closed' ? 'Перекличка завершена' :
        !active ? 'Время отметки истекло' : (ticket ? 'QR открыт до ' : 'Отметка открыта до ') + time(session.closesAt)}</p>
      {closed ? <>
        <p>{date} · {session.teacher}</p>
        <ExportRegister api={api} group={group} members={members} sessions={[session]} />
        <button className="register-back" onClick={onBack}>Все занятия</button>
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
        const state = correcting.mark?.state === 'present' ? 'absent' : 'present';
        void api.run(() => correctAttendanceRecord({ sessionId, userId: correcting.member.userId,
          body: { state, reason } }, api.token), 'Отметка исправлена');
      }}>
        <label>Новая отметка<output>{correcting.mark.state === 'present' ? labels.absent : labels.present}</output></label>
        <label>Причина исправления<textarea name="reason" required maxLength={500}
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
                disabled={api.busy || state === mark?.state} onClick={() => api.run(() =>
                  correctAttendanceRecord({ sessionId, userId: member.userId, body: { state } }, api.token))}>
                {labels[state]}
              </button>)}
            </div>}
          </div>;
        })}</div>
      </>}
    </section>}
  </div>;
}
