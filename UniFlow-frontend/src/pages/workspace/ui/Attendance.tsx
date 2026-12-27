import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { apiRequest } from '../../../shared/api';
import type { ScheduleItem } from '../../../entities/schedule';
import { academic, useData, useAttendance, dateTime, type Api, type Member, type Session } from '../model/learning';
import { AttendanceScanner, ticketPattern } from './AttendanceScanner';
import { Editor } from './Learning';
import { academicTerm } from '../model/terms';
import { dayLabel, universityTime } from '../model/calendar';
type Ticket = { sessionId: number; token: string; closesAt: string };
const labels: Record<string, string> = {
  present: 'Присутствует',
  absent: 'Отсутствует',
  claimed: 'Отметился',
};
const sessions = academic + '/attendance/sessions/';
async function readCode(file: File) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1500 / Math.max(image.width, image.height));
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const { default: decode } = await import('jsqr');
  const result = decode(
    ctx.getImageData(0, 0, canvas.width, canvas.height).data,
    canvas.width,
    canvas.height,
  );
  if (!result) throw Error('QR-код не распознан. Повторите снимок.');
  return result.data;
}
export function Attendance({
  api,
  group,
  teacher,
  lessons,
  members,
  userId,
  scanOpen = false,
  onCloseScan = () => {},
}: {
  api: Api;
  group: string;
  teacher: boolean;
  lessons: ScheduleItem[];
  members: Member[];
  userId: number;
  scanOpen?: boolean;
  onCloseScan?: () => void;
}) {
  const [scanning, scan] = useState(false);
  const history = useAttendance(api, group);
  const [ticket, setTicket] = useState<Ticket>();
  const [selected, select] = useState<number>();
  const session = history?.find((s) => s.sessionId === selected);
  const current = sessions + selected;
  const records = useData(api, teacher && session ? current : '', () =>
    api.get<{ userId: number; state: string }[]>(current + '/records'),
  );
  useEffect(() => {
    if (!ticket) return;
    const timer = setTimeout(
      () => setTicket(undefined),
      Math.max(0, Date.parse(ticket.closesAt) - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [ticket]);
  async function claim(data: FormData) {
    const file = data.get('photo') as File;
    const code = file.size ? await readCode(file) : String(data.get('code')).trim();
    await claimCode(code);
  }
  async function claimCode(code: string) {
    const match = ticketPattern.exec(code);
    if (!match) throw Error('Укажите код занятия из UniFlow');
    await apiRequest(sessions + match[1] + '/claim', {
      method: 'POST',
      token: api.token,
      body: { token: match[2] },
    });
  }
  const assigned = lessons.filter((item) => item.teacherUserId === userId);
  if (!teacher) return <StudentAttendance api={api} history={history} scanOpen={scanOpen} onCloseScan={onCloseScan} />;
  return (
    <>
      <section className="surface attendance-session">
        {teacher ? (
          <>
            <h2>Сегодня</h2>
            {!assigned.length && <p>Нет назначенных вам занятий на сегодня.</p>}
            {assigned.map((item) => (
              <div key={item.id} className="roster-row">
                <span>
                  {item.startsAt.slice(0, 5)} · {item.subject}
                </span>
                <button
                  className="primary"
                  disabled={api.busy || !history}
                  onClick={() =>
                    api.run(async () => {
                      const value = await apiRequest<Ticket>(
                        academic + '/schedule/' + item.id + '/attendance',
                        { method: 'POST', token: api.token, body: {} },
                      );
                      setTicket(value);
                      select(value.sessionId);
                    })
                  }
                >
                  Открыть отметку
                </button>
              </div>
            ))}
            {ticket && (
              <div className="attendance-code">
                <QRCodeSVG size={200} marginSize={4} value={ticket.sessionId + ':' + ticket.token} />
                <p>До {dateTime(ticket.closesAt)}</p>
                <code>
                  {ticket.sessionId}:{ticket.token}
                </code>
              </div>
            )}
          </>
        ) : null}      </section>
      <div className="section-title">
        <h2>Последние занятия · до 100 записей</h2>
        <button className="text-button" onClick={api.retry}>
          Обновить
        </button>
      </div>
      {session && teacher && (
        <section className="surface attendance-session">
          <h3>
            {session.subject} · {session.date}
          </h3>
          {session.state === 'open' && (
            <button
              className="secondary-button"
              disabled={api.busy}
              onClick={async () => {
                if (
                  (await api.save(current, undefined, 'PATCH', 'Сессия закрыта')) &&
                  ticket?.sessionId === selected
                )
                  setTicket(undefined);
              }}
            >
              Закрыть отметку
            </button>
          )}
          {records &&
            members
              .filter((m) => m.role !== 'teacher')
              .map((m) => {
                const mark = records.find((r) => r.userId === m.userId)?.state;
                return (
                  <div key={m.userId} className="roster-row">
                    <span>
                      {m.lastName} {m.firstName}
                      <small>{mark ? labels[mark] : 'Нет отметки'}</small>
                    </span>
                    {['present', 'absent'].map((state) => (
                      <button
                        key={state}
                        className="mark-button"
                        disabled={api.busy || state === mark}
                        onClick={() => api.save(current + '/records/' + m.userId, { state }, 'PUT')}
                      >
                        {state === 'present' ? 'Есть' : 'Нет'}
                      </button>
                    ))}
                  </div>
                );
              })}
        </section>
      )}
      <section className="surface history-list">
        {!history ? <p>Загрузка…</p> : !history.length ? <p>Пока нет записей</p> : history.map((s) => (
          <div className="history-row" key={s.sessionId}>
            <span>{s.date} · {s.startsAt.slice(0, 5)}</span>
            <strong>{s.subject}</strong>
            <button className="text-button" onClick={() => select(s.sessionId)}>
              {s.state === 'closed' ? 'Закрыта' : Date.parse(s.closesAt) < Date.now() ? 'Время истекло' : 'Открыта'} · Список
            </button>
          </div>
        ))}
      </section>
    </>
  );
}


function StudentAttendance({ api, history, scanOpen, onCloseScan }: {
  api: Api;
  history?: Session[];
  scanOpen: boolean;
  onCloseScan: () => void;
}) {
  const today = universityTime(new Date()).day;
  const [term, setTerm] = useState(academicTerm(today));
  const [course, selectCourse] = useState('all');
  const [status, selectStatus] = useState('all');
  const [filtersOpen, showFilters] = useState(false);
  const [camera, showCamera] = useState(false);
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
  const markText = (item: Session) => item.mark ? labels[item.mark] ?? item.mark : 'Нет отметки';

  async function submit(data: FormData) {
    const file = data.get('photo') as File;
    const code = file.size ? await readCode(file) : String(data.get('code')).trim();
    const match = ticketPattern.exec(code);
    if (!match) throw Error('Укажите код занятия из UniFlow');
    const result = await api.run(() => apiRequest(sessions + match[1] + '/claim', {
      method: 'POST', token: api.token, body: { token: match[2] },
    }), 'Отметка зарегистрирована');
    if (result) onCloseScan();
    return result;
  }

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
        <button className="student-attendance-row" key={item.sessionId} onClick={() => selectDetail(item.sessionId)}>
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
    {scanOpen && <div className="attendance-detail-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) onCloseScan(); }}>
      <section className="attendance-detail attendance-scan-dialog" role="dialog" aria-modal="true" aria-label="Отметиться">
        <button aria-label="Закрыть" onClick={onCloseScan}>×</button><h2>Отметиться</h2>
        <button className="attendance-camera-toggle" onClick={() => showCamera(!camera)}>{camera ? 'Закрыть сканер' : 'Сканировать QR-код'}</button>
        {camera && <AttendanceScanner onTicket={code => { showCamera(false); void api.run(async () => { const match = ticketPattern.exec(code); if (!match) throw Error('Укажите код занятия из UniFlow'); await apiRequest(sessions + match[1] + '/claim', { method:'POST', token:api.token, body:{ token:match[2] } }); onCloseScan(); }, 'Отметка зарегистрирована'); }} />}
        <Editor title="Отметиться" api={api} submit={submit}>
          <label>Сфотографируйте QR-код преподавателя<input name="photo" type="file" accept="image/*" capture="environment" /></label>
          <label>Или вставьте код занятия<input name="code" autoComplete="off" required /></label>
        </Editor>
      </section>
    </div>}
  </div>;
}
