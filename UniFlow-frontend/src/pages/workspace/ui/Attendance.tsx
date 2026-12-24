import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { apiRequest } from '../../../shared/api';
import type { ScheduleItem } from '../../../entities/schedule';
import { academic, useData, dateTime, type Api, type Member } from '../model/learning';
import { Editor } from './Learning';
type Session = {
  sessionId: number;
  scheduleId: number;
  state: string;
  closesAt: string;
  mark: string | null;
  date: string;
  startsAt: string;
  subject: string;
};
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
}: {
  api: Api;
  group: string;
  teacher: boolean;
  lessons: ScheduleItem[];
  members: Member[];
  userId: number;
}) {
  const path = academic + '/attendance/history?' + new URLSearchParams({ groupCode: group });
  const history = useData(api, path, () => api.get<Session[]>(path));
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
    const match = /^([1-9]\d*):([A-Za-z0-9_-]{43})$/.exec(code);
    if (!match) throw Error('Укажите код занятия из UniFlow');
    await apiRequest(sessions + match[1] + '/claim', {
      method: 'POST',
      token: api.token,
      body: { token: match[2] },
    });
  }
  const assigned = lessons.filter((item) => item.teacherUserId === userId);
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
        ) : (
          <Editor
            title="Отметиться"
            api={api}
            submit={(data) => api.run(() => claim(data), 'Отметка зарегистрирована')}
          >
            <label>
              Сфотографируйте QR-код преподавателя
              <input name="photo" type="file" accept="image/*" capture="environment" />
            </label>
            <label>
              Или вставьте код занятия
              <input name="code" autoComplete="off" />
            </label>
          </Editor>
        )}
      </section>
      <div className="section-title">
        <h2>История занятий</h2>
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
        {!history ? (
          <p>Загрузка…</p>
        ) : !history.length ? (
          <p>Пока нет записей</p>
        ) : (
          history.map((s) => (
            <div className="history-row" key={s.sessionId}>
              <span>
                {s.date} · {s.startsAt.slice(0, 5)}
              </span>
              <strong>{s.subject}</strong>
              {teacher ? (
                <button className="text-button" onClick={() => select(s.sessionId)}>
                  {s.state === 'closed'
                    ? 'Закрыта'
                    : Date.parse(s.closesAt) < Date.now()
                      ? 'Время истекло'
                      : 'Открыта'}{' '}
                  · Список
                </button>
              ) : (
                <span>{s.mark && labels[s.mark]}</span>
              )}
            </div>
          ))
        )}
      </section>
    </>
  );
}
