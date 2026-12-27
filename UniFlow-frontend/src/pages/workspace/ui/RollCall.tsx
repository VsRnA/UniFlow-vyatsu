import { useEffect, useState } from 'react';
import { ApiError } from '../../../shared/api/client';
import { claimAttendance, getAttendanceHistory, type Session } from '../../../shared/api/academic.generated';
import type { Api } from '../model/learning';
import { AttendanceScanner, readCode, ticketPattern } from './AttendanceScanner';
import { LessonArt } from './LessonArt';
import { StudentDialog } from './StudentDialog';

type State = 'scan' | 'pending' | 'expired' | 'denied' | 'sending' | 'error';

export function RollCall({ api, group, session: initial, close, navigate }: {
  api: Api;
  group: string;
  session: Session;
  close: () => void;
  navigate: (page: string) => void;
}) {
  const [session, refresh] = useState(initial);
  const [state, set] = useState<State>('scan');
  const [error, fail] = useState('');
  const pending = state === 'pending';
  const denied = state === 'denied';
  const expired = state === 'expired';
  const until = new Date(session.closesAt);
  const end = until.toLocaleTimeString('ru-RU', { timeZone:'Europe/Kirov', hour:'2-digit', minute:'2-digit' });
  const date = new Date(session.date).toLocaleDateString('ru-RU', { day:'numeric', month:'long', timeZone:'UTC' });

  useEffect(() => {
    if (state !== 'scan') return;
    const timeout = window.setTimeout(() => set('expired'), Math.max(0, Date.parse(session.closesAt) - Date.now()));
    return () => clearTimeout(timeout);
  }, [state, session.closesAt]);

  async function retry() {
    if (pending) return navigate('attendance');
    if (!expired && until.getTime() > Date.now()) return set('scan');
    set('sending');
    try {
      const history = await getAttendanceHistory({ groupCode:group, includeOpen:true }, api.token);
      const next = history.find(item => item.scheduleId === session.scheduleId && item.state === 'open' && Date.parse(item.closesAt) > Date.now());
      if (!next) return set('expired');
      if (next.mark) return navigate('attendance');
      refresh(next);
      set('scan');
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) api.fail(reason);
      fail('Не удалось обновить перекличку. Повторите попытку.');
      set('error');
    }
  }

  async function submit(input: string | File) {
    set('sending');
    try {
      const code = typeof input === 'string' ? input.trim() : await readCode(input);
      const match = ticketPattern.exec(code);
      if (!match || Number(match[1]) !== session.sessionId) throw Error('Проверьте QR-код выбранного занятия.');
      await claimAttendance({ sessionId: session.sessionId, body: { token: match[2] } }, api.token);
      set('pending');
      api.retry();
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) api.fail(reason);
      if (reason instanceof ApiError && reason.status === 409 && (/закрыт/i.test(reason.message) || Date.now() >= until.getTime())) {
        set('expired');
        return;
      }
      fail(reason instanceof Error ? reason.message : 'Не удалось отправить отметку');
      set('error');
    }
  }

  return <StudentDialog name="roll-call" label="QR-перекличка" close={close}>
    <header><h2>QR-перекличка</h2><button aria-label="Закрыть" onClick={close}><img src="/design-system/study/back.svg" alt="" /><span>Закрыть</span></button></header>
    {state === 'scan' ? <>
      <section className="qr-lesson student-qr__session">
        <small>Перекличка открыта</small>
        <div><h2>{session.subject}</h2><p>Открыта до {end}</p></div><LessonArt subject={session.subject} />
      </section>
      <AttendanceScanner onTicket={submit} denied={() => set('denied')} />
      <section className="student-qr__instructions"><b>Наведите камеру на QR-код преподавателя</b>
        <p>Код распознаётся автоматически. Если не получается отметиться, обратитесь к преподавателю.</p>
      </section>
      <footer>Если камера недоступна, откройте UniFlow на телефоне.</footer>
    </> : state === 'sending' ? <section role="status">Обновляем перекличку…</section> :
      <section className="qr-result" aria-live="polite">
        <small className={expired || state === 'error' ? 'qr-error' : ''}>
          {pending ? 'На проверке' : denied ? 'Требуется разрешение' : expired ? 'QR-код просрочен' : 'Ошибка'}
        </small>
        <div><h3>{pending ? 'Отметка отправлена' : denied ? 'Нет доступа к камере' : 'Не удалось отметиться'}</h3>
          <p>{pending ? 'Преподаватель подтвердит ваше присутствие. Статус можно посмотреть в разделе «Посещаемость».' :
            denied ? 'Разрешите доступ к камере в настройках мессенджера или устройства, затем попробуйте снова.' :
            expired ? 'Попросите преподавателя показать новый QR-код и повторите сканирование.' : error}</p></div>
        <div className="qr-subject student-qr__lesson"><LessonArt subject={session.subject} /><div><b>{session.subject}</b><p>{date} · {session.startsAt.slice(0,5)}{session.endsAt && '–' + session.endsAt.slice(0,5)}</p></div></div>
        <div>
          <button className="dialog-primary" onClick={retry}>
            {pending ? 'Моя посещаемость' : denied ? 'Повторить' : 'Повторить сканирование'}
          </button>
          <button className="dialog-secondary" onClick={() => navigate('schedule')}>К расписанию</button>
        </div>
        {!pending && !expired && <details><summary>Фото или код занятия</summary>
          <input aria-label="Фото QR-кода" type="file" accept="image/*" onChange={event => {
            const file = event.target.files?.[0];
            if (file) void submit(file);
          }} />
          <form onSubmit={event => { event.preventDefault(); void submit(String(new FormData(event.currentTarget).get('code'))); }}>
            <input aria-label="Код занятия" name="code" autoComplete="off" required />
            <button className="dialog-primary">Отправить</button>
          </form>
        </details>}
      </section>}
  </StudentDialog>;
}
