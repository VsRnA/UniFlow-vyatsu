import { ArrowLeft, ArrowRight, CalendarDays, RefreshCw } from 'lucide-react';
import type { ScheduleItem } from '../../../entities/schedule';
import { formatDateKey, startOfCurrentWeek } from '../../../entities/schedule';
import { PageHeader } from '../../../shared/ui';

const weekLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
type ScheduleLesson = {
  id: string;
  title: string;
  kind: string;
  start: string;
  end: string;
  room: string;
  teacher: string;
  day: number;
  color: string;
};

type SchedulePageProps = {
  group: string;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string;
  week: number;
  day: number;
  items: ScheduleItem[];
  onWeekChange: (offset: number) => void;
  onDayChange: (day: number) => void;
  onRetry: () => void;
  onChooseGroup: () => void;
};

function renderLesson(lesson: ScheduleLesson) {
  return <div className="lesson-row" key={lesson.id}>
    <div className="lesson-time"><b>{lesson.start}</b><span>{lesson.end}</span></div>
    <span className={`course-dot ${lesson.color}`}/>
    <div className="lesson-info"><strong>{lesson.title}</strong><span>{[lesson.kind, lesson.teacher].filter(Boolean).join(' · ') || 'Занятие'}</span><small>{lesson.room}</small></div>
  </div>;
}

export default function SchedulePage({ group, status, error, week, day, items, onWeekChange, onDayChange, onRetry, onChooseGroup }: SchedulePageProps) {
  const weekStart = startOfCurrentWeek(week);
  const selectedDate = new Date(weekStart);
  selectedDate.setDate(selectedDate.getDate() + day);
  const dayLessons: ScheduleLesson[] = items
    .filter((item) => item.date === formatDateKey(selectedDate))
    .map((item) => ({
      id: String(item.id),
      title: item.subject,
      kind: item.subgroup || '',
      start: item.startsAt.slice(0, 5),
      end: item.endsAt.slice(0, 5),
      room: item.room || 'Аудитория не указана',
      teacher: item.teacher || '',
      day,
      color: 'blue',
    }));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekTitle = weekStart.getMonth() === weekEnd.getMonth()
    ? `${weekStart.getDate()}–${weekEnd.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}`
    : `${weekStart.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} — ${weekEnd.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  const dayTitle = selectedDate.toDateString() === new Date().toDateString()
    ? `Сегодня, ${selectedDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}`
    : selectedDate.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

  return <>
    <PageHeader title="Расписание" subtitle={group || 'Выберите группу в профиле'} />
    {!group ? <section className="empty-panel"><h2>Для расписания нужна учебная группа</h2><button className="primary" onClick={onChooseGroup}>Выбрать группу</button></section> : status === 'loading' ? <section className="loading-stack" aria-label="Загрузка расписания"><div/><div/><div/></section> : status === 'error' ? <section className="state-panel"><div className="state-icon error-icon"><RefreshCw size={20}/></div><h2>Не удалось загрузить расписание</h2><p>{error}</p><button className="secondary-button" onClick={onRetry}><RefreshCw size={16}/> Повторить</button></section> : <section className="surface schedule-surface">
      <div className="week-controls"><button className="icon-button" aria-label="Предыдущая неделя" onClick={() => onWeekChange(week - 1)}><ArrowLeft size={18}/></button><h2>{weekTitle}</h2><button className="icon-button" aria-label="Следующая неделя" onClick={() => onWeekChange(week + 1)}><ArrowRight size={18}/></button></div>
      <div className="day-picker">{weekLabels.map((label, index) => { const date = new Date(weekStart); date.setDate(date.getDate() + index); return <button key={label} className={day === index ? 'selected' : ''} onClick={() => onDayChange(index)}><span>{label}</span><b>{date.getDate()}</b></button>; })}</div>
      <div className="schedule-day-heading"><h2>{dayTitle}</h2><span>{dayLessons.length ? `${dayLessons.length} ${dayLessons.length === 1 ? 'пара' : 'пары'}` : 'Занятий нет'}</span></div>
      {dayLessons.length ? <div className="lesson-list">{dayLessons.map(renderLesson)}</div> : <div className="schedule-empty"><CalendarDays size={21}/><p>На этот день занятий нет</p><span>Можно открыть соседний день в календаре выше.</span></div>}
    </section>}
  </>;
}
