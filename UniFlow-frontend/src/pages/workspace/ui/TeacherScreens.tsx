import type { GroupMembership } from '../../../entities/user';
import { avatarUrl } from '../model/avatar';
import { useDashboard } from '../model/useDashboard';
import { freshness } from '../model/queryCache';
import { openDialog } from './openDialog';
import { lazy, useEffect, useRef, useState } from 'react';
import { Home, BookOpen, CalendarDays, Check, ChevronRight, ClipboardList, Users, MessageSquare, CircleHelp, Settings, UserRound } from 'lucide-react';
import { shiftDay, universityTime, weekOf } from '../model/calendar';
import { formatDateKey, type ScheduleItem } from '../../../entities/schedule';
import { TeacherCourses } from './TeacherCourses';
import { EditAssignment } from './TeacherEditors';
import { TeacherCourse } from './TeacherCourse';
import { AssignmentPanel } from './Learning';
import { academic, useCourses, useCachedData, useTasks, type Api, type Assignment } from '../model/learning';
import { Quizzes, RecordBook } from './Portal';
import { TeacherCalendar } from './TeacherCalendar';
import { Journal, useColumns, WorkList } from './TeacherJournal';
import { TeacherWork } from './TeacherWork';
import { filterWorks, latestWorks } from '../model/reviews';
import { Mascot } from '../../../shared/ui';
import { StudentAssistant } from './StudentAssistant';
import { TeacherHome } from './TeacherHome';
import { listCoursesForGroup, getAttendanceHistory, listStudyGroupMembers, portalGetAccount, getTeacherSchedule, openScheduleAttendance, type AttendanceToken } from '../../../shared/api/academic.generated';
import './teacher-screens.css';
import './teacher-learning.css';
import './teacher-calendar.css';

const Attendance = lazy(async () => ({ default: (await import('./Attendance')).Attendance }));

export type TeacherScreenId = 'home' | 'schedule' | 'courses' | 'review' | 'attendance' | 'journal';
export type TeacherScreensProps = {
  api: Api;
  userId: number;
  membership: GroupMembership;
  materialsFirst?: boolean;
  initialCourse?: number;
  initialTask?: number;
  initialScreen?: TeacherScreenId;
  firstName: string;
  onAction: (id: string) => void;
  mobile: boolean;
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

export default function TeacherScreens({ api, userId, membership, materialsFirst, initialCourse, initialTask, initialScreen, firstName, onAction, mobile, onNavigate }: TeacherScreensProps) {
  const { id: membershipId, code: groupCode } = membership;
  const [screen, setScreen] = useState<TeacherScreenId>(initialScreen ?? 'home');
  const [assistant, showAssistant] = useState(false);
  const [calendarDay, setCalendarDay] = useState<string>();
  const [weekOffset, setWeekOffset] = useState(0);
  const [studentId, selectStudent] = useState<number>();
  const [tab, selectTab] = useState('Успеваемость');
  const [reviewQuery, setReviewQuery] = useState('');
  const [reviewState, setReviewState] = useState('submitted');
  const [decision, setDecision] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterTask, setFilterTask] = useState('');
  const chooser = useRef<HTMLDialogElement>(null);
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
  const [creation, setCreation] = useState<'task' | 'material' | 'test'>();
  const [journalCourse, setJournalCourse] = useState<number>();
  const [profile, showProfile] = useState<number>();
  const [attempts, showAttempts] = useState<number>();
  const { day: today, time } = universityTime(now);
  const home = screen === 'home';
  const { data: dashboard, preview, recent } = useDashboard(api, userId, membership, today, home);
  const accountInfo = useCachedData(api, home ? '' : 'account:' + membershipId, freshness.profile,
    signal => portalGetAccount({ groupId: membershipId }, api.token, signal));
  const avatar = home ? dashboard?.avatar : accountInfo?.avatar;
  const courses = useCourses(api, home && !assistant ? '' : groupCode);
  const tasks = useTasks(api, !home && screen !== 'schedule' && screen !== 'attendance' ? courses : undefined);
  const range = weekOf(shiftDay(today, screen === 'schedule' ? weekOffset * 7 : 0));
  const scheduleKey = `${academic}/teachers/${userId}/schedule?${new URLSearchParams(range)}`;
  const schedule = useCachedData(api, screen === 'schedule' || screen === 'attendance' ? scheduleKey : '', freshness.schedule, (signal) => getTeacherSchedule({ teacherId: userId, ...range }, api.token, signal));
  const membersPath = `/groups/v1/${membershipId}/members`;
  const members = useCachedData(api, home ? '' : membersPath, freshness.progress, (signal) => listStudyGroupMembers({ groupId: membershipId }, api.token, signal));
  const selectedCourse = courses?.find((course) => course.id === courseId);
  const assignment = tasks?.find(t => t.id === assignmentId);
  const ownedCourses = home ? dashboard?.summary.courses ?? preview?.courses : courses?.filter(c => c.teacherUserId === userId);
  const owned = new Set(ownedCourses?.map(c => c.id));
  const reviews = tasks?.filter(t => t.state !== 'draft' && owned.has(t.courseId));
  const journal = screen === 'journal' && tab === 'Успеваемость';
  const columns = useColumns(api, reviews, journal);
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
    api.clearFeedback();
    showAssistant(false);
    setScreen(next);
    if (next === 'schedule') {
      setCalendarDay(undefined);
      setWeekOffset(0);
    }
    setAttendanceLesson(undefined);
    showAttendanceJournal(false);
    showNews(false);
    setCreation(undefined);
    setJournalCourse(undefined);
    showProfile(undefined);
    showAttempts(undefined);
    window.scrollTo(0, 0);
    setShowMaterials(false);
    selectStudent(undefined);
    if (next === 'journal') selectTab('Успеваемость');
    setCourseId(undefined);
    setAssignment(undefined);
    onNavigate?.(next);
  };
  function openCourseAction(action: 'review' | 'materials' | 'journal' | 'schedule', id: number) {
    return api.run(async () => {
      const current = await listCoursesForGroup({ groupCode }, api.token);
      if (!current.some(course => course.id === id && course.teacherUserId === userId)) {
        throw new Error('Курс больше недоступен для этой группы.');
      }
      if (action === 'journal') {
        navigate('journal');
        setJournalCourse(id);
      } else if (action === 'schedule') {
        navigate('schedule');
      } else if (action === 'review') {
        navigate('review');
        setFilterCourse(String(id));
        setFilterTask('');
        setReviewQuery('');
        setReviewState('submitted');
        setDecision('');
      } else {
        navigate('courses');
        setCourseId(id);
        setShowMaterials(true);
      }
    }, '', false);
  }
  const openAssignment = (item: Pick<Assignment, 'id' | 'courseId'>) => {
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
  async function openQR(lesson: ScheduleItem) {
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
  }

  function backFromJournal() {
    if (detail) { setAssignment(undefined); selectStudent(undefined); }
    else if (attempts) showAttempts(undefined);
    else if (profile) showProfile(undefined);
    else navigate('home');
  }
  function content() {
    if (assignmentId && !tasks) return api.error ? null : loading;
    if (detail) {
      const student = members?.find(item => item.userId === studentId);
      if (screen === 'journal' && !works) return api.error ? null : loading;
      const submitted = works?.some(w => w.task.id === assignment.id && w.submission.userId === studentId);
      if (studentId !== undefined && (screen === 'review' || submitted)) {
        return <TeacherWork key={`${assignment.id}:${studentId}`} api={api} task={assignment} student={student}
          studentId={studentId} groupCode={groupCode} onBack={() => { setAssignment(undefined); selectStudent(undefined); }} />;
      }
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
      today={today} time={time} schedule={dashboard?.schedule} students={dashboard?.students ?? undefined} summary={dashboard?.summary}
      showDay={date => {
        navigate('schedule');
        setCalendarDay(date);
        setWeekOffset((Date.parse(weekOf(date).from) - Date.parse(weekOf(today).from)) / 604800000);
      }}
      news={news} showNews={showNews} navigate={navigate}
      openQR={openQR}
      review={task => {
        navigate('review');
        setFilterCourse('');
        setFilterTask(task ? String(task.id) : '');
        setReviewQuery('');
        setReviewState('submitted');
      }}
      create={kind => {
        if (owned.size > 1 && chooser.current) {
          setCreation(kind);
          chooser.current.returnValue = '';
          openDialog(chooser.current);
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
      materials={lesson => {
        if (lesson.groupCode !== groupCode) return onAction('profile');
        const matches = courses?.filter(row => row.name === lesson.subject);
        navigate('courses');
        if (matches?.length === 1) {
          setCourseId(matches[0].id);
          setShowMaterials(true);
        }
      }}
      history={lesson => {
        navigate('attendance');
        setAttendanceLesson(lesson?.id);
        showAttendanceJournal(!lesson);
      }}
      time={time} attend={openQR} students={members?.filter(m => m.role !== 'teacher').length}
      openGroup={code => code === groupCode ? navigate('courses') : onAction('profile')} />;
    if (screen === 'courses') {
      if (assignment) return <><button className="teacher-back" onClick={() => setAssignment(undefined)}>← К курсу</button>{selectedCourse?.teacherUserId === userId && <EditAssignment key={assignment.id} api={api} task={assignment} />}<AssignmentPanel api={api} task={assignment} owner={selectedCourse?.teacherUserId === userId} student={false} members={members || []} /></>;
      if (selectedCourse) return <TeacherCourse key={selectedCourse.id} api={api} groupId={membershipId}
        userId={userId} course={selectedCourse} tasks={tasks} members={members} works={works}
        today={today} creation={creation} materialsFirst={showMaterials} open={openAssignment}
        back={() => { setCourseId(undefined); setShowMaterials(false); setCreation(undefined); }}
        journal={() => { navigate('journal'); setJournalCourse(selectedCourse.id); }} />;
      if (!courses) return api.error ? null : loading;
      return <TeacherCourses api={api} groupCode={groupCode} membershipId={membershipId}
        members={members} courses={creation ? courses.filter(c => owned.has(c.id)) : courses} tasks={tasks}
        select={id => { setShowMaterials(creation !== 'task'); setCourseId(id); }} />;
    }
    if (screen === 'review') return <>
      <section className="teacher-card review-controls">
        <h2 className="review-title"><span>Очередь работ</span><span>Проверка работ</span></h2>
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
      {!filtered ? (api.error ? null : loading) : <section className="teacher-card review-list">
        <h2>{activeTab.label} · {filtered.length}</h2>
        {filtered.length ? <WorkList works={filtered} open={openWork} groupCode={groupCode} /> : <p>Нет работ по выбранным условиям</p>}
      </section>}
    </>;
    if (screen === 'attendance') return <Attendance api={api} teacher group={groupCode}
      lessons={todayItems.filter(item => item.groupCode === groupCode)} members={members ?? []}
      userId={userId} journal={attendanceJournal} showJournal={showAttendanceJournal} scheduleId={attendanceLesson} initialTicket={ticket} onTicket={setTicket} onClosed={() => setTicket(undefined)} onJournal={() => navigate('journal')} />;
    if (tab !== 'Успеваемость') return <>
      <button className="teacher-back" onClick={() => selectTab('Успеваемость')}>← Журнал группы</button>
      {tab === 'Тесты' ? <Quizzes groupId={membershipId} {...portal} /> : <RecordBook {...portal} />}
    </>;
    if (!columns || !members || !courses) return api.error ? null : loading;
    return <Journal api={api} groupId={membershipId} groupCode={groupCode} columns={columns} members={members}
      courses={courses.filter(c => owned.has(c.id))} courseId={journalCourse} selectCourse={setJournalCourse}
      profile={profile} showProfile={showProfile} attempts={attempts} showAttempts={showAttempts}
      back={backFromJournal} open={openWork} changeGroup={() => onAction('profile')} selectTab={selectTab}
      attendance={() => { navigate('attendance'); showAttendanceJournal(true); }} />;
  }

  const account = <button className="teacher-identity" onClick={() => onAction('profile')}>
    <span>{avatar ? <img src={avatarUrl(avatar)} alt="" /> : firstName.slice(0, 1)}</span>
    <span><b>{firstName}</b><small>Преподаватель<span className="teacher-date"> · {new Date(today).toLocaleDateString('ru-RU', { timeZone: 'UTC', day: 'numeric', month: 'long' })}</span></small></span>
  </button>;
  const filteredReview = screen === 'review' && !!(reviewQuery || filterCourse || filterTask);
  const courseState = screen === 'courses' && (!courses || courses.length === 0 || !!assignment || !!api.error);
  const nested = news || filteredReview || (screen === 'journal' && !!journalCourse)
    || courseState;
  return <div className="teacher-workspace" data-learning={screen} data-news={news || undefined} data-nested={nested || undefined}>
    <TeacherNavigation screen={screen} attendanceJournal={attendanceJournal} queueSize={home ? dashboard?.summary.pendingCount : queue?.length ?? recent?.pendingCount}
      onAction={onAction} onSelect={navigate} />
    <dialog ref={chooser} className="teacher-course-picker" aria-labelledby="course-choice" onClose={() => {
      if (!chooser.current?.returnValue) setCreation(undefined);
    }}>
      <h2 id="course-choice">Выберите курс</h2>
      <form method="dialog">
        {ownedCourses?.map(c => <button key={c.id} value={c.id} onClick={() => {
          const kind = creation;
          navigate('courses');
          setCourseId(c.id);
          setCreation(kind);
          setShowMaterials(kind === 'material');
        }}>{c.name}</button>)}
        <button value="">Отмена</button>
      </form>
    </dialog>
    <main className="teacher-main" data-assistant={assistant || undefined}>
      <header className="teacher-topline">
        {(courseState || filteredReview) && <button className="teacher-section-back" aria-label="Назад" onClick={() => {
          if (assignment) setAssignment(undefined);
          else if (filteredReview) {
            setFilterCourse('');
            setFilterTask('');
            setReviewQuery('');
          } else navigate('home');
        }}><img alt="" src="/design-system/teacher/back.svg" /></button>}
        {screen === 'journal' && <button className="teacher-return" aria-label="Назад" onClick={tab === 'Успеваемость' ? backFromJournal : () => selectTab('Успеваемость')}><img alt="" src="/design-system/teacher/journal-back.svg" /></button>}
        {screen === 'attendance' && <button className="teacher-return" aria-label={attendanceJournal ? 'К посещаемости' : 'К расписанию'} onClick={() => attendanceJournal ? showAttendanceJournal(false) : navigate('schedule')}>
          <img src={attendanceJournal ? '/design-system/teacher/journal-back.svg' : '/design-system/teacher/back.svg'} alt="" />
        </button>}
        <strong>{attendanceJournal ? 'Журнал' : news ? 'Объявления и события' : detail ? 'Работа студента' : attempts ? 'Попытки теста' : profile ? 'Оценки студента' : activeScreen.label}</strong>
        <button className="teacher-search" onClick={() => onAction('search')}>
          <img alt="" src="/design-system/support/OutlineSearchNormal.svg" />Поиск по UniFlow
        </button>
        <button className="teacher-chat" aria-label="ИИ-помощник" onClick={() => showAssistant(true)}><Mascot size="s" /><span>ИИ-помощник</span></button>
        <button aria-label="Уведомления" onClick={() => onAction('notices')}>
          <picture><source media="(max-width: 900px)" srcSet="/design-system/tasks/notification.svg" />
            <img alt="" src="/design-system/figma-mobile/notification-outline.svg" /></picture>
        </button>
        {account}
      </header>
      <div className="teacher-content">
        {api.error ? <p role="alert">{/failed to fetch|networkerror|load failed/i.test(api.error) ? 'Нет подключения' : api.error} <button onClick={api.retry}>Повторить</button></p> : api.message && <p role="status">{api.message}</p>}
        {assistant ? <StudentAssistant firstName={firstName} mobile={mobile} onClose={() => showAssistant(false)}
          teacher={{ courses: courses?.filter(course => owned.has(course.id)) ?? [], selectedId: courseId,
            busy: api.busy, open: openCourseAction }} /> : content()}
      </div>
    </main>
  </div>;
}

function TeacherIcon({ id, active }: { id: Exclude<TeacherScreenId, 'attendance'>; active?: TeacherScreenId }) {
  const attendance = active === 'attendance' || active === 'schedule';
  const desktop = {
    home: active !== 'home' ? 'study/desktop-home' : 'news/home', schedule: attendance ? 'teacher/calendar-active' : 'teacher/calendar',
    courses: active === 'courses' ? 'study/desktop-book' : 'teacher/book', review: active === 'review' ? 'teacher/review-active' : 'teacher/review',
    journal: active === 'journal' ? 'grades/SideAward' : 'teacher/journal',
  };
  const mobile = {
    home: active !== 'home' ? 'account/tab-home' : 'news/tab-home', schedule: attendance ? 'teacher/schedule' : 'account/tab-schedule',
    courses: active === 'courses' ? 'study/book' : 'account/tab-courses', review: active === 'review' ? 'teacher/check-active' : 'teacher/check', journal: 'teacher/journal',
  };
  return <picture>
    <source media="(max-width: 900px)" srcSet={'/design-system/' + mobile[id] + '.svg'} />
    <img alt="" src={'/design-system/' + desktop[id] + '.svg'} />
  </picture>;
}

export function TeacherNavigation({ screen, attendanceJournal, queueSize, onAction, onSelect }: {
  screen?: TeacherScreenId;
  attendanceJournal?: boolean;
  queueSize?: number;
  onAction: (id: string) => void;
  onSelect: (id: TeacherScreenId) => void;
}) {
  const [more, setMore] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!more) return;
    function dismiss(event: Event) {
      const target = event.target;
      if (target instanceof Node && !popover.current?.contains(target) && !toggle.current?.contains(target)) {
        setMore(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setMore(false);
      toggle.current?.focus();
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [more]);

  function navigate(id: TeacherScreenId) {
    setMore(false);
    onSelect(id);
  }
  function openSection(id: string) {
    setMore(false);
    onAction(id);
  }
  const extra = <>
    <button onClick={() => openSection('threads')}><MessageSquare size={20} />Обращения</button>
    <button onClick={() => openSection('faq')}><CircleHelp size={20} />Помощь и FAQ</button>
    <button onClick={() => openSection('settings')}><Settings size={20} />Настройки</button>
    <button onClick={() => openSection('profile')}><UserRound size={20} />Мой профиль</button>
  </>;
  return <>
    <nav className="teacher-tabs" aria-label="Разделы преподавателя">
      <div className="teacher-brand"><b>UniFlow</b>ВятГУ · Преподаватель<span>Учебный процесс</span></div>
      {screens.map(item => <button key={item.id} className={(attendanceJournal ? 'journal' : screen === 'attendance' ? 'schedule' : screen) === item.id ? 'is-active' : ''} onClick={() => navigate(item.id)}>
        {item.id !== 'attendance' ? <TeacherIcon id={item.id} active={attendanceJournal ? 'journal' : screen} /> : <item.icon size={18} />}<span>{item.label}</span>
        {item.id === 'courses' && <span className="teacher-short">Курсы</span>}
        {item.id === 'review' && <span className="teacher-short">Проверка</span>}
        {item.id === 'review' && !!queueSize && <b className="teacher-count">{queueSize}</b>}
      </button>)}
      <div className="teacher-support"><span>Поддержка</span>{extra}</div>
      <button ref={toggle} className={'teacher-more' + (!screen ? ' is-active' : '')} aria-expanded={more} onClick={() => setMore(!more)}>
        <img src={attendanceJournal ? '/design-system/account/tab-profile.svg' : '/design-system/news/tab-more.svg'} alt="" />Ещё
      </button>
    </nav>
    {more && <nav ref={popover} className="teacher-popover" aria-label="Дополнительные разделы преподавателя">
      {screens.slice(4).map(item => <button key={item.id} onClick={() => navigate(item.id)}><item.icon size={20} />{item.label}</button>)}
      {extra}
    </nav>}
  </>;
}
