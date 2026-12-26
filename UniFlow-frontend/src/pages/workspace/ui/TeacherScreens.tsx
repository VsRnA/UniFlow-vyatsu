import { useState } from 'react';
import { BookOpen, CalendarDays, Check, ChevronRight, ClipboardList, Plus, Search, Users } from 'lucide-react';
import { shiftDay, universityTime, weekOf } from '../model/calendar';
import { formatDateKey, type ScheduleItem } from '../../../entities/schedule';
import { Attendance } from './Attendance';
import { AssignmentPanel, CoursePanel, Editor, Notices } from './Learning';
import { academic, useCourses, useData, useTasks, type Api, type Assignment, type Member } from '../model/learning';
import { Quizzes, RecordBook } from './Portal';
import { TeacherCalendar } from './TeacherCalendar';
import { Journal, useColumns, WorkList } from './TeacherJournal';
import { filterWorks, latestWorks } from '../model/reviews';
import './teacher-screens.css';

export type TeacherScreenId = 'home' | 'schedule' | 'courses' | 'review' | 'attendance' | 'journal';
export type TeacherScreensProps = {
  api: Api;
  userId: number;
  groupCode: string;
  membershipId: number;
  materialsFirst?: boolean;
  initialCourse?: number;
  initialTask?: number;
  initialScreen?: TeacherScreenId;
  onNavigate?: (screen: TeacherScreenId) => void;
};

const screens: { id: TeacherScreenId; label: string; icon: typeof CalendarDays }[] = [
  { id: 'home', label: 'Главная', icon: CalendarDays },
  { id: 'schedule', label: 'Расписание', icon: CalendarDays },
  { id: 'courses', label: 'Курсы и группы', icon: BookOpen },
  { id: 'review', label: 'Проверка работ', icon: Check },
  { id: 'attendance', label: 'Посещаемость', icon: Users },
  { id: 'journal', label: 'Журнал', icon: ClipboardList },
];

export default function TeacherScreens({ api, userId, groupCode, membershipId, materialsFirst, initialCourse, initialTask, initialScreen, onNavigate }: TeacherScreensProps) {
  const [screen, setScreen] = useState<TeacherScreenId>(initialScreen ?? 'home');
  const [weekOffset, setWeekOffset] = useState(0);
  const [studentId, selectStudent] = useState<number>();
  const [tab, selectTab] = useState('Успеваемость');
  const [reviewQuery, setReviewQuery] = useState('');
  const [reviewState, setReviewState] = useState('all');
  const [courseId, setCourseId] = useState<number | undefined>(initialCourse);
  const [assignmentId, setAssignment] = useState<number | undefined>(initialTask);
  const courses = useCourses(api, groupCode);
  const tasks = useTasks(api, courses);
  const { day: today, time } = universityTime(new Date());
  const range = weekOf(shiftDay(today, screen === 'home' ? 0 : weekOffset * 7));
  const scheduleKey = `${academic}/teachers/${userId}/schedule?${new URLSearchParams(range)}`;
  const schedule = useData(api, scheduleKey, (signal) => api.get<ScheduleItem[]>(scheduleKey, signal));
  const membersPath = `/groups/v1/${membershipId}/members`;
  const members = useData(api, membersPath, (signal) => api.get<Member[]>(membersPath, signal));
  const selectedCourse = courses?.find((course) => course.id === courseId);
  const assignment = tasks?.find(t => t.id === assignmentId);
  const owned = new Set(courses?.filter(c => c.teacherUserId === userId).map(c => c.id));
  const reviews = tasks?.filter(t => t.state !== 'draft' && owned.has(t.courseId));
  const journal = screen === 'journal' && tab === 'Успеваемость';
  const columns = useColumns(api, journal || screen === 'review' || screen === 'home' ? reviews : undefined, journal);
  const works = columns && members ? latestWorks(columns, members) : undefined;
  const queue = works && filterWorks(works, '', 'submitted');
  const filtered = works && filterWorks(works, reviewQuery, reviewState);
  const portal = { api, userId, courses, members, teacher: true, base: '/portal/v1/groups/' + membershipId + '/' };
  const todayItems = schedule?.filter((item) => item.date === today) || [];
  const current = todayItems.find(item => item.startsAt <= time && time < item.endsAt);
  const upcoming = todayItems.filter(item => item.startsAt > time);
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(range.from + 'T12:00:00');
    date.setDate(date.getDate() + index);
    return { key: formatDateKey(date), label: date.toLocaleDateString('ru-RU', { weekday: 'short' }), date: date.getDate() };
  });
  const navigate = (next: TeacherScreenId) => {
    setScreen(next);
    selectStudent(undefined);
    if (next === 'journal') selectTab('Успеваемость');
    setCourseId(undefined);
    setAssignment(undefined);
    onNavigate?.(next);
  };
  const openAssignment = (item: Assignment) => {
    setAssignment(item.id);
    setCourseId(item.courseId);
  };
  function openWork(task: Assignment, id: number) {
    if (assignment && (screen === 'review' || screen === 'journal')) return <>
      <button className="teacher-back" onClick={() => setAssignment(undefined)}>← К списку</button>
      <h2>{assignment.title}</h2>
      <AssignmentPanel api={api} task={assignment} studentId={studentId} owner={owned.has(assignment.courseId)}
        student={false} members={members ?? []} />
    </>;
    if (screen === 'home') setScreen('review');
    selectStudent(id);
    openAssignment(task);
  }
  const activeScreen = screens.find((item) => item.id === screen)!;
  const loading = <div className="teacher-skeleton" aria-label="Загрузка данных"><i /><i /><i /></div>;

  function content() {
    if (screen === 'home') return <>
      <div className="teacher-home-grid">
        <div className="teacher-day-column">
          <section className="teacher-hero"><div><span className="teacher-eyebrow">ПРЕПОДАВАТЕЛЬ · {groupCode}</span><h2>Здравствуйте!</h2><p>{new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div><div className="teacher-hero-mark"><BookOpen size={30} /></div>{current && <div className="teacher-current"><span>ТЕКУЩАЯ ПАРА</span><b>{current.subject}</b><small>{current.startsAt.slice(0, 5)} · {current.room || 'Аудитория не указана'}</small><button onClick={() => navigate('attendance')}>Открыть перекличку <ChevronRight size={16} /></button></div>}</section>
          <section className="teacher-card teacher-quick"><header><h2>Быстрые действия</h2></header><div><button onClick={() => navigate('courses')}><Plus size={16} /> Назначить задание</button><button onClick={() => { navigate('journal'); selectTab('Тесты'); }}><Plus size={16} /> Назначить тест</button><button onClick={() => navigate('courses')}><Plus size={16} /> Добавить материал</button></div></section>
          <section className="teacher-card"><header><h2>Далее сегодня</h2><button className="teacher-link" onClick={() => navigate('schedule')}>Расписание <ChevronRight size={16} /></button></header>{!schedule ? loading : upcoming.length ? upcoming.slice(0, 2).map((item) => <div className="teacher-row" key={item.id}><strong>{item.startsAt.slice(0, 5)}<small>до {item.endsAt.slice(0, 5)}</small></strong><span><b>{item.subject}</b><small>{item.groupCode || groupCode} · {item.room || 'Аудитория не указана'}</small></span><ChevronRight size={17} /></div>) : <p className="teacher-empty">Больше занятий сегодня нет</p>}</section>
          <section className="teacher-card teacher-announcements"><header><h2>Объявления и события</h2><button className="teacher-link" onClick={() => navigate('courses')}>Все <ChevronRight size={16} /></button></header><Notices api={api} courses={courses || []} university /></section>
        </div>
        <aside className="teacher-study-column">
          <section className="teacher-card teacher-review-queue"><header><h2>Очередь проверки</h2><button className="teacher-link" onClick={() => navigate('review')}>Все задания <ChevronRight size={16} /></button></header>{!queue ? loading : queue.length ? <WorkList works={queue.slice(0, 3)} open={openWork} /> : <p>Все работы проверены</p>}</section>
          <section className="teacher-card"><header><h2>Сроки сдачи</h2><button className="teacher-link" onClick={() => navigate('review')}>Все задания <ChevronRight size={16} /></button></header>{!reviews ? loading : reviews.filter((task) => Date.parse(task.dueAt) > Date.now()).slice(0, 3).map((task) => <button className="teacher-row teacher-row-button" key={task.id} onClick={() => { setScreen('courses'); openAssignment(task); }}><span className="teacher-row-icon"><ClipboardList size={18} /></span><span><b>{task.title}</b><small>{task.courseName || 'Курс'} · до {new Date(task.dueAt).toLocaleDateString('ru-RU')}</small></span><ChevronRight size={17} /></button>)}</section>
          <section className="teacher-card teacher-session"><header><h2>Сессия</h2><button className="teacher-link" onClick={() => navigate('journal')}>Журнал <ChevronRight size={16} /></button></header><div className="teacher-session-tiles"><button onClick={() => navigate('journal')}><span>КОНСУЛЬТАЦИЯ</span><b>Оценки</b><small>Открыть журнал</small></button><button onClick={() => navigate('journal')}><span>ЭКЗАМЕН</span><b>Сессия</b><small>Успеваемость группы</small></button></div></section>
        </aside>
      </div>
    </>;
    if (screen === 'schedule') return !schedule ? loading : <TeacherCalendar api={api} days={weekDays}
      today={today} lessons={schedule} shift={delta => setWeekOffset(value => delta ? value + delta : 0)}
      attend={() => navigate('attendance')} />;
    if (screen === 'courses') {
      if (assignment) return <><button className="teacher-back" onClick={() => setAssignment(undefined)}>← К курсу</button><AssignmentPanel api={api} task={assignment} owner={selectedCourse?.teacherUserId === userId} student={false} members={members || []} /></>;
      if (selectedCourse) return <><button className="teacher-back" onClick={() => setCourseId(undefined)}>← Все курсы</button><CoursePanel materialsFirst={materialsFirst && courseId === initialCourse} api={api} course={selectedCourse} owner={selectedCourse.teacherUserId === userId} tasks={tasks} open={openAssignment} /></>;
      return <><header className="teacher-page-heading"><div><span className="teacher-eyebrow">УЧЕБНЫЕ МАТЕРИАЛЫ</span><h2>Курсы и группы</h2></div></header>{!courses ? loading : courses.length ? <div className="teacher-course-grid">{courses.map((course) => <button className="teacher-course" key={course.id} onClick={() => setCourseId(course.id)}><span className="teacher-course-icon"><BookOpen size={20} /></span><strong>{course.name}</strong><small>{course.termCode || 'Текущий семестр'}</small><span className="teacher-course-foot">{tasks?.filter((task) => task.courseId === course.id).length ?? '…'} заданий <ChevronRight size={16} /></span></button>)}</div> : <section className="teacher-card teacher-empty">Курсы для группы пока не созданы.</section>}{courses && <Editor api={api} title="Создать курс" submit={(data) => api.save('/academic/v1/courses', { groupCode, name: data.get('name'), termCode: data.get('term') || undefined })}><label>Название курса<input name="name" required maxLength={255} /></label><label>Семестр<input name="term" maxLength={32} /></label></Editor>}</>;
    }
    if (screen === 'review') return <><header className="teacher-page-heading"><div><span className="teacher-eyebrow">ОЦЕНИВАНИЕ</span><h2>Проверка работ</h2></div></header><section className="teacher-card teacher-review-filter"><label><Search size={17} /><input value={reviewQuery} onChange={(event) => setReviewQuery(event.target.value)} placeholder="Поиск по заданию или студенту" /></label><select value={reviewState} onChange={(event) => setReviewState(event.target.value)}><option value="all">Все работы</option><option value="submitted">На проверке</option><option value="accepted">Приняты</option><option value="returned">Возвращены</option><option value="rejected">Отклонены</option></select></section>
      {!filtered ? loading : <section className="teacher-card">{filtered.length
        ? <WorkList works={filtered} open={openWork} /> : 'Нет работ по выбранным условиям'}</section>}</>;
    if (screen === 'attendance') return <><header className="teacher-page-heading"><div><span className="teacher-eyebrow">ЗАНЯТИЯ</span><h2>Посещаемость</h2></div></header>{!schedule ? loading : <Attendance api={api} teacher group={groupCode} lessons={schedule} members={members || []} userId={userId} />}</>;
    return <>
      <h2>Журнал · {groupCode}</h2>
      <div className="journal-tabs">{['Успеваемость', 'Тесты', 'Итоги'].map(label =>
        <button key={label} aria-pressed={tab === label} onClick={() => selectTab(label)}>{label}</button>)}</div>
      {tab === 'Тесты' ? <Quizzes {...portal} /> : tab === 'Итоги' ? <RecordBook {...portal} />
        : columns && members ? <Journal columns={columns} members={members} open={openWork} /> : loading}
    </>;
  }

  return <div className="teacher-workspace"><nav className="teacher-tabs" aria-label="Разделы преподавателя">{screens.map((item) => <button key={item.id} className={screen === item.id ? 'is-active' : ''} onClick={() => navigate(item.id)}><item.icon size={18} /><span>{item.label}</span></button>)}</nav><main className="teacher-main"><header className="teacher-topline"><div><span>UniFlow</span><i />{activeScreen.label}</div><span className="teacher-group-chip">{groupCode}</span></header><div className="teacher-content">{api.error ? <p role="alert">{api.error} <button onClick={api.retry}>Повторить</button></p> : api.message && <p role="status">{api.message}</p>}{content()}</div></main></div>;
}

