import { RowArrow } from '../../../shared/ui/RowArrow';
import { openDialog } from './openDialog';
import { useState } from 'react';
import { listAttendanceRecords } from '../../../shared/api/academic.generated';
import { type Api, type Member, type Session } from '../model/learning';
import { LessonArt } from './LessonArt';
import { academicTerm } from '../model/terms';
import { termName } from '../model/termName';
import './attendance-register.css';

export const markLabels = { claimed: 'На проверке', present: 'Присутствовал', absent: 'Отсутствовал' };
export const lessonDate = (date: string) => new Date(date + 'T12:00:00').toLocaleDateString('ru', { day: 'numeric', month: 'long' });
export const lessonTime = (row: Session) => row.startsAt.slice(0, 5) + '–' + row.endsAt.slice(0, 5);

type RegisterProps = {
  api: Api;
  group: string;
  members: Member[];
  sessions: Session[];
};

export function ExportRegister({ api, group, members, sessions }: RegisterProps) {
  const [history, setHistory] = useState<{ date: Date; count: number; ready: boolean }[]>([]);
  const [pending, setPending] = useState(false);
  async function exportFile() {
    const date = new Date();
    const count = sessions.length;
    setPending(true);
    try {
      const ready = await api.run(download, '', false);
      setHistory(previous => [{ date, count, ready: !!ready }, ...previous]);
    } finally {
      setPending(false);
    }
  }
  async function download() {
    const { default: write } = await import('write-excel-file');
    const rows = [['Группа', 'Дата', 'Время', 'Дисциплина', 'Студент', 'Отметка', 'Причина исправления']];
    for (const session of sessions) {
      const records = await listAttendanceRecords({ sessionId: session.sessionId }, api.token);
      const marks = new Map(records.map(row => [row.userId, row]));
      for (const member of members) {
        if (member.role !== 'student' && member.role !== 'leader') continue;
        const mark = marks.get(member.userId);
        rows.push([group, session.date, lessonTime(session), session.subject, member.lastName + ' ' + member.firstName,
          mark ? markLabels[mark.state] : 'Нет отметки', mark?.history.at(-1)?.reason ?? '']);
      }
    }
    await write(rows.map((row, i) => row.map(value => ({ value, type: String, fontWeight: i ? undefined : 'bold' as const }))),
      { fileName: 'Посещаемость-' + group.replace(/[^а-яёa-z0-9-]/gi, '_') + '.xlsx',
        columns: [18, 16, 16, 36, 36, 22, 50].map(width => ({ width })) });
  }
  return <><button className="ar-export" disabled={pending || api.busy || !sessions.length || !members.length}
    onClick={exportFile}>Выгрузить XLSX</button>
    <details>
      <summary>История выгрузок</summary>
      <small>За время работы с этим журналом. Файлы не хранятся в UniFlow.</small>
      {pending && <p role="status">Подготовка XLSX…</p>}
      {!pending && !history.length && <p>Выгрузок пока нет</p>}
      {history.map(({ date, count, ready }, index) => <p key={index}>
        {date.toLocaleString('ru-RU')} · {count} занятий · {ready ? 'Файл сформирован' : 'Ошибка выгрузки'}
      </p>)}
    </details>
  </>;
}

export function AttendanceRegister({ api, group, members, sessions, select, grades }: RegisterProps & {
  select: (id: number) => void;
  grades?: () => void;
}) {
  const [subject, setSubject] = useState(sessions[0]?.subject ?? '');
  const [term, setTerm] = useState(sessions.length ? academicTerm(sessions[0].date) : '');
  const [month, setMonth] = useState(sessions[0]?.date.slice(0, 7) ?? '');
  const terms = [...new Set(sessions.map(s => academicTerm(s.date)))].sort().reverse();
  const byTerm = sessions.filter(s => (!term || academicTerm(s.date) === term) && (!subject || s.subject === subject));
  const months = [...new Set(byTerm.map(s => s.date.slice(0, 7)))].sort().reverse();
  const visible = byTerm.filter(s => s.date.startsWith(month));
  const students = members.filter(m => m.role === 'leader' || m.role === 'student').length;
  return <div className="ar-journal">
    <section>
      <h2>Журнал группы</h2>
      {grades && <div className="ar-tabs"><button onClick={grades}>Успеваемость</button><span>Посещаемость</span></div>}
      <div className="ar-filters">
        <select aria-label="Дисциплина" value={subject} onChange={e => { setSubject(e.target.value); setMonth(''); }}>
          <option value="">Все дисциплины</option>
          {[...new Set(sessions.map(s => s.subject))].map(s => <option key={s}>{s}</option>)}
        </select>
        <span>{group}</span>
        <select aria-label="Семестр" value={term} onChange={e => { setTerm(e.target.value); setMonth(''); }}>
          <option value="">Все семестры</option>
          {terms.map(t => <option key={t} value={t}>{termName(t)}</option>)}
        </select>
        <select aria-label="Месяц" value={month} onChange={e => setMonth(e.target.value)}>
          <option value="">Все месяцы</option>
          {months.map(m => <option key={m} value={m}>{new Date(m + '-01T12:00:00').toLocaleString('ru', { month: 'long', year: 'numeric' })}</option>)}
        </select>
        <ExportRegister api={api} group={group} members={members} sessions={visible} />
      </div>
    </section>
    <section><h2>Занятия · {visible.length}</h2>
      {!visible.length && <p>Нет занятий за выбранный период</p>}
      {visible.map(row => <button className="ar-lesson" key={row.sessionId} onClick={() => select(row.sessionId)}>
        {/баз[аы] данных/i.test(row.subject)
          ? <span className="tc-database"><img src="/design-system/inbox/database.svg" alt="" /></span>
          : <LessonArt subject={row.subject} />}
        <span>{[lessonDate(row.date), row.lessonType, !subject && row.subject].filter(Boolean).join(' · ')}
          <small>{lessonTime(row)} · {row.presentCount ?? '…'} из {students}</small>
        </span><RowArrow />
      </button>)}
    </section>
  </div>;
}

export function CloseRollCall({ api, session, group, present, total, pending, first, close, cancel }: {
  api: Api; session: Session; group: string; present: number; total: number; pending: number;
  first?: string; close: () => void; cancel: () => void;
}) {
  return <dialog className="ar-dialog" aria-labelledby="ar-title" onCancel={cancel}
    ref={element => { if (element && !element.open) openDialog(element); }}>
    <h2 id="ar-title">{pending === 1 ? 'Осталась одна отметка' : pending ? 'Проверьте отметки' : 'Завершить перекличку?'}</h2>
    {pending ? <p>{first} · QR. Перед завершением проверьте все отметки. Осталось {pending}.</p> : <>
      <p>{session.subject} · {group} · {lessonDate(session.date)}</p>
      <b>{present} из {total} присутствуют</b>
      <p>QR-код перестанет действовать. В журнале можно будет исправить отметку, указав причину.</p>
      <button className="ar-primary" disabled={api.busy} onClick={close}>Завершить</button>
    </>}
    <button disabled={api.busy} onClick={cancel}>Вернуться к списку</button>
  </dialog>;
}
