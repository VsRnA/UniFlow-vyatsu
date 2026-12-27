import { useEffect, useState } from 'react';
import { Home, BookOpen, CalendarDays, Check, ChevronRight, ClipboardList, Users } from 'lucide-react';
import { shiftDay, universityTime, weekOf } from '../model/calendar';
import { formatDateKey } from '../../../entities/schedule';
import { Attendance } from './Attendance';
import { TeacherCourses } from './TeacherCourses';
import { AssignmentPanel, CoursePanel } from './Learning';
import { academic, useCourses, useData, useTasks, type Api, type Assignment } from '../model/learning';
import { Quizzes, RecordBook } from './Portal';
import { TeacherCalendar } from './TeacherCalendar';
import { Journal, useColumns, WorkList } from './TeacherJournal';
import { TeacherWork } from './TeacherWork';
import { filterWorks, latestWorks } from '../model/reviews';
import { Mascot } from '../../../shared/ui';
import { TeacherHome } from './TeacherHome';
import { getAttendanceHistory, listStudyGroupMembers, portalGetAccount, getTeacherSchedule, openScheduleAttendance, type AttendanceToken } from '../../../shared/api/academic.generated';
import './teacher-screens.css';
import './teacher-learning.css';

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
  const [calendarDay, setCalendarDay] = useState<string>();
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
  const [attendanceJournal, showAttendanceJournal] = useState(false);
  const [attendanceLesson, setAttendanceLesson] = useState<number>();
  const [ticket, setTicket] = useState<AttendanceToken>();
  const [news, showNews] = useState(false);
  const [creation, setCreation] = useState<'task' | 'material'>();
  const learning = screen === 'home' || screen === 'attendance' || screen === 'courses';
  const accountInfo = useData(api, learning ? String(membershipId) : '',
    signal => portalGetAccount({ groupId: membershipId }, api.token, signal));
  const courses = useCourses(api, groupCode);
  const tasks = useTasks(api, courses);
  const { day: today, time } = universityTime(now);
  const range = screen === 'home' ? { from: today, to: shiftDay(today, 90) } : weekOf(shiftDay(today, screen === 'schedule' ? weekOffset * 7 : 0));
  const scheduleKey = `${academic}/teachers/${userId}/schedule?${new URLSearchParams(range)}`;
  const schedule = useData(api, scheduleKey, (signal) => getTeacherSchedule({ teacherId: userId, ...range }, api.token, signal));
  const membersPath = `/groups/v1/${membershipId}/members`;
  const members = useData(api, membersPath, (signal) => listStudyGroupMembers({ groupId: membershipId }, api.token, signal));
  const selectedCourse = courses?.find((course) => course.id === courseId);
  const assignment = tasks?.find(t => t.id === assignmentId);
  const owned = new Set(courses?.filter(c => c.teacherUserId === userId).map(c => c.id));
  const reviews = tasks?.filter(t => t.state !== 'draft' && owned.has(t.courseId));
  const journal = screen === 'journal' && tab === 'Успеваемость';
  const columns = useColumns(api, journal || learning || screen === 'review' ? reviews : undefined, journal);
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
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(range.from + 'T12:00:00');
    date.setDate(date.getDate() + index);
    return { key: formatDateKey(date), label: date.toLocaleDateString('ru-RU', { weekday: 'short' }), date: date.getDate() };
  });
  const navigate = (next: TeacherScreenId) => {
    setScreen(next);
    if (next === 'schedule') {
      setCalendarDay(undefined);
      setWeekOffset(0);
    }
    setAttendanceLesson(undefined);
    showAttendanceJournal(false);
    showNews(false);
    setCreation(undefined);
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
    if (screen === 'home') return <TeacherHome api={api} firstName={firstName} userId={userId} group={groupCode}
      today={today} time={time} schedule={schedule} members={members} queue={queue} tasks={reviews}
      showDay={date => {
        navigate('schedule');
        setCalendarDay(date);
        setWeekOffset((Date.parse(weekOf(date).from) - Date.parse(weekOf(today).from)) / 604800000);
      }}
      news={news} showNews={showNews} navigate={navigate}
      openQR={async lesson => {
        if (lesson.groupCode !== groupCode) return onAction('profile');
        if (ticket?.scheduleId === lesson.id && Date.parse(ticket.closesAt) > Date.now()) return navigate('attendance');
        const ok = await api.run(async () => {
          const sessions = await getAttendanceHistory({ groupCode, includeOpen: true }, api.token);
          const existing = sessions.find(row => row.scheduleId === lesson.id && row.state === 'open' && Date.parse(row.closesAt) > Date.now());
          if (existing) {
            setTicket(undefined);
            return;
          }
          const closesAt = new Date(lesson.date + 'T' + lesson.endsAt + '+03:00').toISOString();
          setTicket(await openScheduleAttendance({ scheduleId: lesson.id, body: { closesAt } }, api.token));
        });
        if (ok) {
          navigate('attendance');
          setAttendanceLesson(lesson.id);
        }
      }}
      review={task => {
        navigate('review');
        setFilterCourse('');
        setFilterTask(task ? String(task.id) : '');
        setReviewQuery('');
        setReviewState('submitted');
      }}
      create={kind => {
        if (kind === 'test') {
          navigate('journal');
          selectTab('Тесты');
          return;
        }
        navigate('courses');
        setCreation(kind);
        setShowMaterials(kind === 'material');
        if (owned.size === 1) setCourseId([...owned][0]);
      }}
      open={task => { navigate('courses'); openAssignment(task); }} />;
    if (screen === 'schedule') return <TeacherCalendar initialDay={calendarDay} api={api} days={weekDays}
      today={today} groupCode={groupCode} lessons={schedule ?? []} loading={!schedule} shift={delta => setWeekOffset(value => delta ? value + delta : 0)}
      attend={id => { navigate('attendance'); setAttendanceLesson(id); }} />;
    if (screen === 'courses') {
      if (assignment) return <><button className="teacher-back" onClick={() => setAssignment(undefined)}>← К курсу</button><AssignmentPanel api={api} task={assignment} owner={selectedCourse?.teacherUserId === userId} student={false} members={members || []} /></>;
      if (selectedCourse) return <><button className="teacher-back" onClick={() => { setCourseId(undefined); setShowMaterials(false); }}>← Все курсы</button><CoursePanel materialsFirst={showMaterials} api={api} course={selectedCourse} owner={selectedCourse.teacherUserId === userId} tasks={tasks} open={openAssignment} /></>;
      if (!courses) return api.error ? null : loading;
      return <TeacherCourses api={api} groupCode={groupCode} membershipId={membershipId}
        members={members} courses={courses} tasks={tasks}
        select={id => { setShowMaterials(creation !== 'task'); setCourseId(id); }} />;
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
    if (screen === 'attendance') return <Attendance api={api} teacher group={groupCode}
      lessons={todayItems.filter(item => item.groupCode === groupCode)} members={members ?? []}
      userId={userId} journal={attendanceJournal} showJournal={showAttendanceJournal} scheduleId={attendanceLesson} initialTicket={ticket} onTicket={setTicket} onClosed={() => setTicket(undefined)} onJournal={() => navigate('journal')} />;
    return <>
      <section className="teacher-card review-controls">
        <h2>Журнал группы · {groupCode}</h2>
        <div className="review-tabs">
          <button aria-pressed={tab === 'Успеваемость'} onClick={() => selectTab('Успеваемость')}>Успеваемость</button>
          <button onClick={() => { navigate('attendance'); showAttendanceJournal(true); }}>Посещаемость</button>
          <button aria-pressed={tab === 'Тесты'} onClick={() => selectTab('Тесты')}>Тесты</button>
          <button aria-pressed={tab === 'Итоги'} onClick={() => selectTab('Итоги')}>Итоги</button>
        </div>
      </section>
      {tab === 'Тесты' ? <Quizzes groupId={membershipId} {...portal} /> : tab === 'Итоги' ? <RecordBook {...portal} />
        : columns && members ? <Journal columns={columns} members={members} open={openWork} /> : loading}
    </>;
  }

  const account = <button className="teacher-identity" onClick={() => onAction('profile')}>
    <span>{accountInfo?.avatar ? <img src={accountInfo.avatar} alt="" /> : firstName.slice(0, 1)}</span>
    <span><b>{firstName}</b><small>Преподаватель<span className="teacher-date"> · {new Date(today).toLocaleDateString('ru-RU', { timeZone: 'UTC', day: 'numeric', month: 'long' })}</span></small></span>
  </button>;
  const extra = <>
    <button onClick={() => onAction('threads')}>{learning && <img src="/design-system/teacher/help.svg" alt="" />}Обращения</button>
    <button onClick={() => onAction('faq')}>{learning && <img src="/design-system/teacher/info.svg" alt="" />}Помощь и FAQ</button>
    <button onClick={() => onAction('settings')}>Настройки</button>
    <button onClick={() => onAction('profile')}>Мой профиль</button>
  </>;
  return <div className="teacher-workspace" data-learning={learning ? screen : undefined} data-news={news || undefined}>
    <nav className="teacher-tabs" aria-label="Разделы преподавателя">
      {learning && <div className="teacher-brand"><b>UniFlow</b>ВятГУ · Преподаватель<span>Учебный процесс</span></div>}
      {screens.map(item => <button key={item.id} className={(attendanceJournal ? 'journal' : screen === 'attendance' ? 'schedule' : screen) === item.id ? 'is-active' : ''} onClick={() => navigate(item.id)}>
        {learning && item.id !== 'attendance' ? <TeacherIcon id={item.id} active={attendanceJournal ? 'journal' : screen} /> : <item.icon size={18} />}<span>{item.label}</span>
        {item.id === 'courses' && <span className="teacher-short">Курсы</span>}
        {item.id === 'review' && <span className="teacher-short">Проверка</span>}
        {learning && item.id === 'review' && !!queue?.length && <b className="teacher-count">{queue.length}</b>}
      </button>)}
      <div className="teacher-support">{learning && <span>Поддержка</span>}{extra}</div>
      <button className="teacher-more" aria-expanded={more} onClick={() => setMore(!more)}>
        <img src={attendanceJournal ? '/design-system/account/tab-profile.svg' : learning ? '/design-system/news/tab-more.svg' : '/design-system/figma-mobile/more-square.svg'} alt="" />Ещё
      </button>
    </nav>
    {more && <nav className="teacher-popover">
      {screens.slice(4).map(item => <button key={item.id} onClick={() => navigate(item.id)}>{item.label}</button>)}
      {extra}
    </nav>}
    <main className="teacher-main">
      <header className="teacher-topline">
        {screen === 'attendance' && <button className="teacher-return" aria-label={attendanceJournal ? 'К посещаемости' : 'К расписанию'} onClick={() => attendanceJournal ? showAttendanceJournal(false) : navigate('schedule')}>
          <img src={attendanceJournal ? '/design-system/teacher/journal-back.svg' : '/design-system/teacher/back.svg'} alt="" />
        </button>}
        <strong>{attendanceJournal ? 'Журнал' : news ? 'Объявления и события' : detail ? 'Работа студента' : activeScreen.label}</strong>
        <button className="teacher-search" onClick={() => onAction('search')}>
          <img alt="" src={learning ? '/design-system/support/OutlineSearchNormal.svg' : '/design-system/figma-mobile/search-normal.svg'} />Поиск по UniFlow
        </button>
        <button className="teacher-chat" aria-label="ИИ-помощник" onClick={onAssistant}><Mascot size="s" /><span>ИИ-помощник</span></button>
        <button aria-label="Уведомления" onClick={() => onAction('notices')}>
          <picture>{learning && <source media="(max-width: 900px)" srcSet="/design-system/tasks/notification.svg" />}
            <img alt="" src="/design-system/figma-mobile/notification-outline.svg" /></picture>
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

function TeacherIcon({ id, active }: { id: Exclude<TeacherScreenId, 'attendance'>; active: TeacherScreenId }) {
  const attendance = active === 'attendance';
  const desktop = {
    home: active !== 'home' ? 'study/desktop-home' : 'news/home', schedule: attendance ? 'teacher/calendar-active' : 'teacher/calendar',
    courses: active === 'courses' ? 'study/desktop-book' : 'teacher/book', review: 'teacher/review', journal: 'teacher/journal',
  };
  const mobile = {
    home: active !== 'home' ? 'account/tab-home' : 'news/tab-home', schedule: attendance ? 'teacher/schedule' : 'account/tab-schedule',
    courses: active === 'courses' ? 'study/book' : 'account/tab-courses', review: 'teacher/check', journal: 'teacher/journal',
  };
  return <picture>
    <source media="(max-width: 900px)" srcSet={'/design-system/' + mobile[id] + '.svg'} />
    <img alt="" src={'/design-system/' + desktop[id] + '.svg'} />
  </picture>;
}
