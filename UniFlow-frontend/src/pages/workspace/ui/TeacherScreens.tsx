import { useEffect, useState } from 'react';
import { Home, BookOpen, CalendarDays, Check, ChevronRight, ClipboardList, Users } from 'lucide-react';
import { shiftDay, universityTime, weekOf } from '../model/calendar';
import { formatDateKey, type ScheduleItem } from '../../../entities/schedule';
import { Attendance } from './Attendance';
import { AssignmentPanel, CoursePanel, Editor, Notices } from './Learning';
import { academic, useCourses, useData, useTasks, type Api, type Assignment, type Member } from '../model/learning';
import { Quizzes, RecordBook } from './Portal';
import { TeacherCalendar } from './TeacherCalendar';
import { Journal, useColumns, WorkList } from './TeacherJournal';
import { TeacherWork } from './TeacherWork';
import { filterWorks, latestWorks } from '../model/reviews';
import { Mascot } from '../../../shared/ui';
import { fullDayLabel } from './LiveSchedule';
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
  firstName: string;
  onAction: (id: string) => void;
  onAssistant: () => void;
  onNavigate?: (screen: TeacherScreenId) => void;
};

const screens: { id: TeacherScreenId; label: string; icon: typeof CalendarDays }[] = [
  { id: 'home', label: 'Главная', icon: Home },
  { id: 'schedule', label: 'Расписание', icon: CalendarDays },
  { id: 'courses', label: 'Курсы и группы', icon: BookOpen },
  { id: 'review', label: 'Проверка работ', icon: Check },
  { id: 'attendance', label: 'Посещаемость', icon: Users },
  { id: 'journal', label: 'Журнал', icon: ClipboardList },
];

export default function TeacherScreens({ api, userId, groupCode, membershipId, materialsFirst, initialCourse, initialTask, initialScreen, firstName, onAction, onAssistant, onNavigate }: TeacherScreensProps) {
  const [screen, setScreen] = useState<TeacherScreenId>(initialScreen ?? 'home');
  const [weekOffset, setWeekOffset] = useState(0);
  const [studentId, selectStudent] = useState<number>();
  const [tab, selectTab] = useState('Успеваемость');
  const [reviewQuery, setReviewQuery] = useState('');
  const [reviewState, setReviewState] = useState('submitted');
  const [decision, setDecision] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterTask, setFilterTask] = useState('');
  const [more, setMore] = useState(false);
  const [showMaterials, setShowMaterials] = useState(!!materialsFirst);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  const [courseId, setCourseId] = useState<number | undefined>(initialCourse);
  const [assignmentId, setAssignment] = useState<number | undefined>(initialTask);
  const courses = useCourses(api, groupCode);
  const tasks = useTasks(api, courses);
  const { day: today, time } = universityTime(now);
  const range = weekOf(shiftDay(today, screen === 'schedule' ? weekOffset * 7 : 0));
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
  const matching = works && filterWorks(works, reviewQuery, 'all').filter(({ task }) =>
    (!filterCourse || String(task.courseId) === filterCourse) && (!filterTask || String(task.id) === filterTask));
  const reviewTabs = [
    { id: 'submitted', label: 'На проверке' },
    { id: 'returned', label: 'На доработке' },
    { id: 'checked', label: 'Проверено' },
  ].map(item => ({
    ...item,
    rows: matching?.filter(({ submission }) => item.id === 'checked'
      ? ['accepted', 'rejected'].includes(submission.state) : submission.state === item.id),
  }));
  const activeTab = reviewTabs.find(item => item.id === reviewState)!;
  const filtered = reviewState === 'checked' && decision
    ? activeTab.rows?.filter(row => row.submission.state === decision)
    : activeTab.rows;
  const portal = { api, userId, courses, members, teacher: true, base: '/portal/v1/groups/' + membershipId + '/' };
  const todayItems = schedule?.filter((item) => item.date === today) || [];
  const current = todayItems.find(item => item.groupCode === groupCode && item.startsAt <= time && time < item.endsAt);
  const upcoming = todayItems.filter(item => item.startsAt > time);
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(range.from + 'T12:00:00');
    date.setDate(date.getDate() + index);
    return { key: formatDateKey(date), label: date.toLocaleDateString('ru-RU', { weekday: 'short' }), date: date.getDate() };
  });
  const navigate = (next: TeacherScreenId) => {
    setScreen(next);
    window.scrollTo(0, 0);
    setMore(false);
    setShowMaterials(false);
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
    window.scrollTo(0, 0);
    if (screen === 'home') navigate('review');
    selectStudent(id);
    openAssignment(task);
  }
  const activeScreen = screens.find((item) => item.id === screen)!;
  const loading = <div className="teacher-skeleton" aria-label="Загрузка данных"><i /><i /><i /></div>;

  const detail = assignment && (screen === 'review' || screen === 'journal');
  function content() {
    if (detail) {
      const student = members?.find(item => item.userId === studentId);
      if (screen === 'review' && studentId !== undefined) return <TeacherWork key={`${assignment.id}:${studentId}`} api={api} task={assignment} student={student} studentId={studentId} groupCode={groupCode} onBack={() => { setAssignment(undefined); selectStudent(undefined); }} />;
      return <section className="teacher-card teacher-work">
        <button className="teacher-back" onClick={() => { setAssignment(undefined); selectStudent(undefined); }}>
          {screen === 'journal' ? '← К журналу' : '← К списку'}
        </button>
        <h2>{student ? student.firstName + ' ' + student.lastName : 'Студент №' + studentId}</h2>
        <p>{assignment.courseName} · {groupCode}</p>
        <h3>{assignment.title}</h3>
        <AssignmentPanel api={api} task={assignment} studentId={studentId} owner={owned.has(assignment.courseId)}
          student={false} members={members ?? []} />
      </section>;
    }
    if (screen === 'home') return <>
      <div className="teacher-home-grid">
        <div className="teacher-day-column">
          <section className="teacher-welcome">
            <div><h1>Здравствуйте, {firstName}!</h1><small>{fullDayLabel(today)}</small></div>
            {current && <article>
              <small>Идёт сейчас</small>
              <h2>{current.subject}</h2>
              <span>{[current.groupCode, current.lessonType].filter(Boolean).join(' · ')}</span>
              <div>{current.startsAt.slice(0, 5)}–{current.endsAt.slice(0, 5)} · {current.room || 'Аудитория не указана'}</div>
              <footer>Посещаемость
                <button onClick={() => navigate('attendance')}>Открыть перекличку</button>
              </footer>
            </article>}
          </section>
          <section className="teacher-card teacher-quick">
            <header><h2>Быстрые действия</h2><button className="teacher-link" onClick={() => navigate('courses')}>Курсы</button></header>
            <div>
              <button onClick={() => navigate('courses')}>Назначить задание</button>
              <button onClick={() => { navigate('journal'); selectTab('Тесты'); }}>Назначить тест</button>
              <button onClick={() => { navigate('courses'); setShowMaterials(true); }}>Добавить материал</button>
            </div>
          </section>
          <section className="teacher-card"><header><h2>Далее сегодня</h2><button className="teacher-link" onClick={() => navigate('schedule')}>Расписание <ChevronRight size={16} /></button></header>{!schedule ? loading : upcoming.length ? upcoming.slice(0, 2).map((item) => <div className="teacher-row" key={item.id}><strong>{item.startsAt.slice(0, 5)}<small>до {item.endsAt.slice(0, 5)}</small></strong><span><b>{item.subject}</b><small>{item.groupCode || groupCode} · {item.room || 'Аудитория не указана'}</small></span><ChevronRight size={17} /></div>) : <p className="teacher-empty">Больше занятий сегодня нет</p>}</section>
          <section className="teacher-card teacher-announcements"><header><h2>Объявления и события</h2><button className="teacher-link" onClick={() => navigate('courses')}>Все <ChevronRight size={16} /></button></header><Notices api={api} courses={courses || []} university /></section>
        </div>
        <aside className="teacher-study-column">
          <section className="teacher-card teacher-review-queue"><header><h2>На проверке · {queue?.length ?? '…'}</h2><button className="teacher-link" onClick={() => { navigate('review'); setReviewState('submitted'); }}>Все работы <ChevronRight size={16} /></button></header>{!queue ? loading : queue.length ? <WorkList works={queue.slice(0, 3)} open={openWork} /> : <p>Все работы проверены</p>}</section>
          <section className="teacher-card"><header><h2>Сроки сдачи</h2><button className="teacher-link" onClick={() => { navigate('review'); setReviewState('submitted'); }}>Все работы <ChevronRight size={16} /></button></header>{!reviews ? loading : reviews.filter((task) => Date.parse(task.dueAt) > Date.now()).slice(0, 3).map((task) => <button className="teacher-row teacher-row-button" key={task.id} onClick={() => { navigate('courses'); openAssignment(task); }}><span className="teacher-row-icon"><ClipboardList size={18} /></span><span><b>{task.title}</b><small>{task.courseName || 'Курс'} · до {new Date(task.dueAt).toLocaleDateString('ru-RU')}</small></span><ChevronRight size={17} /></button>)}</section>
          <section className="teacher-card teacher-session"><header><h2>Сессия</h2><button className="teacher-link" onClick={() => navigate('journal')}>Журнал <ChevronRight size={16} /></button></header><div className="teacher-session-tiles"><button onClick={() => navigate('journal')}><span>КОНСУЛЬТАЦИЯ</span><b>Оценки</b><small>Открыть журнал</small></button><button onClick={() => navigate('journal')}><span>ЭКЗАМЕН</span><b>Сессия</b><small>Успеваемость группы</small></button></div></section>
        </aside>
      </div>
    </>;
    if (screen === 'schedule') return <TeacherCalendar api={api} days={weekDays}
      today={today} groupCode={groupCode} lessons={schedule ?? []} loading={!schedule} shift={delta => setWeekOffset(value => delta ? value + delta : 0)}
      attend={() => navigate('attendance')} />;
    if (screen === 'courses') {
      if (assignment) return <><button className="teacher-back" onClick={() => setAssignment(undefined)}>← К курсу</button><AssignmentPanel api={api} task={assignment} owner={selectedCourse?.teacherUserId === userId} student={false} members={members || []} /></>;
      if (selectedCourse) return <><button className="teacher-back" onClick={() => { setCourseId(undefined); setShowMaterials(false); }}>← Все курсы</button><CoursePanel materialsFirst={showMaterials} api={api} course={selectedCourse} owner={selectedCourse.teacherUserId === userId} tasks={tasks} open={openAssignment} /></>;
      return <><header className="teacher-page-heading"><div><span className="teacher-eyebrow">УЧЕБНЫЕ МАТЕРИАЛЫ</span><h2>Курсы и группы</h2></div></header>{!courses ? loading : courses.length ? <div className="teacher-course-grid">{courses.map((course) => <button className="teacher-course" key={course.id} onClick={() => setCourseId(course.id)}><span className="teacher-course-icon"><BookOpen size={20} /></span><strong>{course.name}</strong><small>{course.termCode || 'Текущий семестр'}</small><span className="teacher-course-foot">{tasks?.filter((task) => task.courseId === course.id).length ?? '…'} заданий <ChevronRight size={16} /></span></button>)}</div> : <section className="teacher-card teacher-empty">Курсы для группы пока не созданы.</section>}{courses && <Editor api={api} title="Создать курс" submit={(data) => api.save('/academic/v1/courses', { groupCode, name: data.get('name'), termCode: data.get('term') || undefined })}><label>Название курса<input name="name" required maxLength={255} /></label><label>Семестр<input name="term" maxLength={32} /></label></Editor>}</>;
    }
    if (screen === 'review') return <>
      <section className="teacher-card review-controls">
        <h2>Проверка работ</h2>
        <div className="review-tabs">
          {reviewTabs.map(item => <button key={item.id} aria-pressed={reviewState === item.id}
            onClick={() => setReviewState(item.id)}>{item.label} {item.rows?.length ?? '…'}</button>)}
        </div>
        {reviewState === 'checked' && (
          <select aria-label="Решение" value={decision} onChange={event => setDecision(event.target.value)}>
            <option value="">Все решения</option>
            <option value="accepted">Приняты</option>
            <option value="rejected">Отклонены</option>
          </select>
        )}
        <input aria-label="Поиск работ" type="search" value={reviewQuery} onChange={event => setReviewQuery(event.target.value)}
          placeholder="Поиск по имени студента или заданию" />
        <div className="review-fields">
          <select aria-label="Курс" value={filterCourse} onChange={event => { setFilterCourse(event.target.value); setFilterTask(''); }}>
            <option value="">Все курсы</option>
            {courses?.filter(c => owned.has(c.id)).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button onClick={() => onAction('profile')} aria-label="Выбрать группу">{groupCode}</button>
          <select aria-label="Задание" value={filterTask} onChange={event => setFilterTask(event.target.value)}>
            <option value="">Все задания</option>
            {reviews?.filter(t => !filterCourse || String(t.courseId) === filterCourse)
              .map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
        </div>
      </section>
      {!filtered ? loading : <section className="teacher-card review-list">
        <h2>{activeTab.label} · {filtered.length}</h2>
        {filtered.length ? <WorkList works={filtered} open={openWork} groupCode={groupCode} /> : <p>Нет работ по выбранным условиям</p>}
      </section>}
    </>;
    if (screen === 'attendance') return <><header className="teacher-page-heading"><div><span className="teacher-eyebrow">ЗАНЯТИЯ</span><h2>Посещаемость</h2></div></header>{!schedule ? loading : <Attendance api={api} teacher group={groupCode} lessons={todayItems.filter(item => item.groupCode === groupCode)} members={members || []} userId={userId} />}</>;
    return <>
      <section className="teacher-card review-controls">
        <h2>Журнал группы · {groupCode}</h2>
        <div className="review-tabs">
          <button aria-pressed={tab === 'Успеваемость'} onClick={() => selectTab('Успеваемость')}>Успеваемость</button>
          <button onClick={() => navigate('attendance')}>Посещаемость</button>
          <button aria-pressed={tab === 'Тесты'} onClick={() => selectTab('Тесты')}>Тесты</button>
          <button aria-pressed={tab === 'Итоги'} onClick={() => selectTab('Итоги')}>Итоги</button>
        </div>
      </section>
      {tab === 'Тесты' ? <Quizzes groupId={membershipId} {...portal} /> : tab === 'Итоги' ? <RecordBook {...portal} />
        : columns && members ? <Journal columns={columns} members={members} open={openWork} /> : loading}
    </>;
  }

  const account = <button className="teacher-identity" onClick={() => onAction('profile')}>
    <span>{firstName.slice(0, 1)}</span>
    <span><b>{firstName}</b><small>Преподаватель<span className="teacher-date"> · {new Date(today).toLocaleDateString('ru-RU', { timeZone: 'UTC', day: 'numeric', month: 'long' })}</span></small></span>
  </button>;
  const extra = <>
    <button onClick={() => onAction('threads')}>Обращения</button>
    <button onClick={() => onAction('faq')}>Помощь и FAQ</button>
    <button onClick={() => onAction('settings')}>Настройки</button>
    <button onClick={() => onAction('profile')}>Мой профиль</button>
  </>;
  return <div className="teacher-workspace">
    <nav className="teacher-tabs" aria-label="Разделы преподавателя">
      {screens.map(item => <button key={item.id} className={screen === item.id ? 'is-active' : ''} onClick={() => navigate(item.id)}>
        <item.icon size={18} /><span>{item.label}</span>
        {item.id === 'courses' && <span className="teacher-short">Курсы</span>}
        {item.id === 'review' && <span className="teacher-short">Проверка</span>}
      </button>)}
      <div className="teacher-support">{extra}</div>
      <button className="teacher-more" aria-expanded={more} onClick={() => setMore(!more)}>
        <img src="/design-system/figma-mobile/more-square.svg" alt="" />Ещё
      </button>
    </nav>
    {more && <nav className="teacher-popover">
      {screens.slice(4).map(item => <button key={item.id} onClick={() => navigate(item.id)}>{item.label}</button>)}
      {extra}
    </nav>}
    <main className="teacher-main">
      <header className="teacher-topline">
        <strong>{detail ? 'Работа студента' : activeScreen.label}</strong>
        <button className="teacher-search" onClick={() => onAction('search')}>
          <img alt="" src="/design-system/figma-mobile/search-normal.svg" />Поиск по UniFlow
        </button>
        <button className="teacher-chat" aria-label="ИИ-помощник" onClick={onAssistant}><Mascot size="s" /><span>ИИ-помощник</span></button>
        <button aria-label="Уведомления" onClick={() => onAction('notices')}>
          <img alt="" src="/design-system/figma-mobile/notification-outline.svg" />
        </button>
        {account}
      </header>
      <div className="teacher-content">
        {api.error ? <p role="alert">{api.error} <button onClick={api.retry}>Повторить</button></p> : api.message && <p role="status">{api.message}</p>}
        {content()}
      </div>
    </main>
  </div>;
}
