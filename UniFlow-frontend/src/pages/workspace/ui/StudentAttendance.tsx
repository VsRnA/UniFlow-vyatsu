import { ChevronDown, Clock3 } from 'lucide-react';
import { Mascot } from '../../../shared/ui';
import './student-attendance.css';

const records = [
  ['23 дек.', '08:30–10:00', 'Английский язык', 'Соколова Е. А.', 'Присутствие'],
  ['22 дек.', '13:50–15:20', 'Алгоритмы', 'Кузнецов Д. С.', 'Отсутствие'],
  ['22 дек.', '12:00–13:30', 'Проектирование базы данных', 'Смирнова О. В.', 'Присутствие'],
  ['21 дек.', '10:10–11:40', 'Компьютерные сети', 'Иванов А. П.', 'Нет отметки'],
  ['21 дек.', '08:30–10:00', 'Алгоритмы', 'Кузнецов Д. С.', 'Присутствие'],
];

export function StudentAttendance({ group, onMark }: { group: string; onMark: () => void }) {
  return <main className="student-attendance">
    <div className="student-attendance__overview">
      <section className="student-attendance__live">
        <h2>Привет, Анна!</h2><p>Среда, 23 декабря · {group}</p>
        <article className="student-attendance__lesson">
          <div className="student-attendance__lesson-top"><span>Идёт сейчас</span><b>13 мин до конца</b></div>
          <div className="student-attendance__lesson-main"><div><h3>Базы данных</h3><p>Смирнова О. В. · Лекция</p></div><img className="student-attendance__database" src="/design-system/artwork-database.svg" alt="" /><div className="student-attendance__time"><span><Clock3 size={16} fill="#858a9a" stroke="#858a9a" /><b>10:10–11:40</b></span><span>Корпус 1 · ауд. 304</span></div></div>
          <div className="student-attendance__checkin"><div><b>QR-перекличка</b><span>Открыта до 11:40</span></div><button onClick={onMark}>Отметиться</button></div>
        </article>
      </section>
      <section className="student-attendance__summary"><h2>Посещаемость за семестр</h2><div className="student-attendance__bar"><i /><i /><i /></div>
        <div><i className="present" /><span>Присутствие</span><b>24</b></div><div><i className="absent" /><span>Отсутствие</span><b>3</b></div><div><i className="pending" /><span>На проверке</span><b>0</b></div><div><i className="none" /><span>Нет отметки</span><b>1</b></div>
      </section>
    </div>
    <section className="student-attendance__filters"><label className="period"><select aria-label="Период"><option>За семестр</option><option>За месяц</option><option>За неделю</option></select><ChevronDown size={16} /></label><span className="spacer" /><label><select aria-label="Дисциплина"><option>Все дисциплины</option><option>Английский язык</option><option>Алгоритмы</option></select><ChevronDown size={16} /></label><label><select aria-label="Статус"><option>Все статусы</option><option>Присутствие</option><option>Отсутствие</option><option>Нет отметки</option></select><ChevronDown size={16} /></label></section>
    <section className="student-attendance__history"><h2>История отметок</h2><table><thead><tr><th>Дата</th><th>Время</th><th>Дисциплина</th><th>Преподаватель</th><th>Статус</th></tr></thead><tbody>{records.map((record, index) => <tr key={`${record[0]}-${record[2]}-${index}`}>{record.map((value, cell) => <td key={cell}>{cell === 4 ? <span className={`status status--${value === 'Присутствие' ? 'present' : value === 'Отсутствие' ? 'absent' : 'none'}`}>{value}</span> : <span className={cell === 2 ? 'subject' : ''}>{value}</span>}</td>)}</tr>)}</tbody></table></section>
  </main>;
}
