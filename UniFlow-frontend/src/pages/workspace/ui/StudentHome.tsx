import { useNotices } from '../model/useNotices';
import { RollCall } from './RollCall';
import { portalGetAccount, portalListQuizzes, listCourseMaterialsForMember, type Session } from '../../../shared/api/academic.generated';
import { StudentAssignment } from './StudentAssignment';
import { StudentDialog } from './StudentDialog';
import { StudentTasks, TaskRows, useTaskFilters } from './StudentTasks';
import { Channels, RecordBook, Quizzes } from './Portal';
import { InboxDialog, Notifications, type NoticeDestination } from './Notifications';
import { lazy, useState, useEffect, useRef } from 'react';
import {
  Bell, X, ArrowLeft, BookMarked, BookOpen, CalendarCheck, CalendarDays, Check, ChevronRight,
  GraduationCap, Home, ListChecks, MessagesSquare, RefreshCw, UserRound,
} from 'lucide-react';
import { Artwork, BottomNavigation, Mascot, MascotWidget, NavigationSidebar, type NavigationLink } from '../../../shared/ui';
import { useBotSession } from '../../../features/bot-auth';
import { getCurrentUser, getMyGroups, type CurrentUser, type GroupMembership } from '../../../entities/user';
import { selectStudyGroup } from '../../../features/select-study-group';
import {
  useAttendance,
  useCourses,
  useData,
  useTasks,
  useLearningApi,
  type Assignment,
  type Member,
  type Api,
} from '../model/learning';
import { universityTime, dayLabel } from '../model/calendar';
import type { HomeDestination } from '../model/home';
import { LessonArt, Today, Calendar, Lessons, fullDayLabel, useSchedule, useUpcomingExam } from './LiveSchedule';
import { StudentAssistant } from './StudentAssistant';
import { AttendanceDesktop } from './AttendanceDesktop';
import { Attendance } from './Attendance';
import { StudentStudy } from './StudentStudy';
import { StudentNews } from './StudentNews';
import { AssignmentPanel } from './Learning';
import StudentRecords from './StudentRecords';
import StudentAccountScreens, { SearchPage } from './StudentAccountScreens';
import type { TeacherScreenId } from './TeacherScreens';
import type { AppealContext } from './SupportForm';
import SupportScreens from './SupportScreens';
import './student-home.css';
import './student-study.css';
import './calendar.css';
import './student-dialog.css';
import { StudentMore } from './StudentMore';

const loadTeacherScreens = () => import('./TeacherScreens');
const TeacherScreens = lazy(loadTeacherScreens);
const TeacherNavigation = lazy(async () => ({ default: (await loadTeacherScreens()).TeacherNavigation }));

const navigation: NavigationLink[] = [
  { id: 'home', label: 'Главная', icon: <Home size={20} /> },
  { id: 'schedule', label: 'Расписание', icon: <CalendarDays size={20} /> },
  { id: 'courses', label: 'Курсы', icon: <BookOpen size={20} /> },
  { id: 'tasks', label: 'Задания', icon: <Check size={20} /> },
  { id: 'profile', label: 'Профиль', icon: <UserRound size={20} /> },
];
const quickLinks = [
  { id: 'results', label: 'Зачётка', icon: BookMarked },
  { id: 'quizzes', label: 'Тесты', icon: ListChecks },
  { id: 'threads', label: 'Обращения', icon: MessagesSquare },
  { id: 'attendance', label: 'Посещаемость', icon: CalendarCheck },
  { id: 'grades', label: 'Оценки и экзамены', icon: GraduationCap },
];
const desktopNavigation = [
  { id: 'home', label: 'Главная', icon: 'home-2.svg' },
  { id: 'schedule', label: 'Расписание', icon: 'calendar.svg' },
  { id: 'courses', label: 'Курсы', icon: 'book.svg' },
  { id: 'tasks', label: 'Задания', icon: 'note.svg' },
  { id: 'attendance', label: 'Посещаемость', icon: 'clock.svg' },
  { id: 'grades', label: 'Оценки и экзамены', icon: 'award.svg' },
];
function navigationIcon(id: string, selected: boolean, fallback: string, desktop = false) {
  if (id === 'home' && selected && desktop) return 'news/home.svg';
  if (id === 'home' && !selected) return desktop ? 'study/desktop-home.svg' : 'study/home-2.svg';
  if (id === 'courses' && selected) return desktop ? 'study/desktop-book.svg' : 'study/book.svg';
  return `figma-mobile/${fallback}`;
}

const scheduleMobileNavigation = navigation.map((item) => ({
  ...item,
  id: item.id === 'profile' ? 'more' : item.id,

  label: item.id === 'courses' ? 'Учёба' : item.id === 'profile' ? 'Ещё' : item.label,
}));

const moreNavigation = scheduleMobileNavigation.map((item) => ({
  ...item,
  icon: <img alt="" width="24" height="24" src={item.id === 'more' ? '/design-system/figma-mobile/more-square.svg' : `/design-system/account/tab-${item.id}.svg`} />,
}));

function Feedback({ api }: { api: Api }) {
  if (api.error)
    return (
      <p role="alert">
        {api.error}{' '}
        <button className="text-button" onClick={api.retry}>
          Повторить загрузку
        </button>
      </p>
    );
  return api.message ? <p role="status">{api.message}</p> : null;
}

function SignOutButton({ onSignOut }: SessionProps) {
  const { signOutNotice } = useBotSession();
  return (
    <button className="secondary-button" onClick={() => {
      if (window.confirm(signOutNotice)) onSignOut();
    }}>
      Выйти
    </button>
  );
}

type SessionProps = { onSignOut: () => void };
export default function StudentHome({ onSignOut }: SessionProps) {
  const { sessionToken, invalidateSession } = useBotSession();
  const api = useLearningApi(sessionToken, invalidateSession);
  const profile = useData(api, 'profile', () =>
    Promise.all([getCurrentUser(sessionToken), getMyGroups(sessionToken)]),
  );
  if (!profile)
    return (
      <main className="surface">
        <Feedback api={api} />
        {!api.error && 'Загрузка профиля…'} <SignOutButton onSignOut={onSignOut} />
      </main>
    );
  const [user, groups] = profile;
  const membership = groups.find((g) => g.id === user.selectedGroupId) ?? groups[0];
  return (
    <Workspace
      key={membership?.id}
      user={user}
      groups={groups}
      membership={membership}
      onSignOut={onSignOut}
      changeGroup={async (id) => {
        await selectStudyGroup(sessionToken, id);
        api.retry();
      }}
    />
  );
}

type WorkspaceProps = SessionProps & {
  user: CurrentUser;
  groups: GroupMembership[];
  membership?: GroupMembership;
  changeGroup: (id: number) => Promise<void>;
};

function Workspace({ user, groups, membership, onSignOut, changeGroup }: WorkspaceProps) {
  const { sessionToken, invalidateSession } = useBotSession();
  const api = useLearningApi(sessionToken, invalidateSession);
  const group = membership?.code || '';
  const roleLabel = membership
    ? { teacher: 'Преподаватель', leader: 'Староста', student: 'Студент' }[membership.role]
    : 'Нет группы';
  const teacher = membership?.role === 'teacher';
  const [appeal, setAppeal] = useState<AppealContext & { assignment: Assignment }>();
  const [page, setPage] = useState<HomeDestination>(group ? 'home' : 'profile');
  const [teacherScreen, setTeacherScreen] = useState<TeacherScreenId>('home');
  const [reportProfile, setReportProfile] = useState(false);
  const [returnPages, setReturnPages] = useState<HomeDestination[]>([]);
  const [inbox, setInbox] = useState(false);
  const [noticeDestination, setNoticeDestination] = useState<NoticeDestination>();
  const [searchOpen, setSearchOpen] = useState(false);
  const [newsOpen, setNewsOpen] = useState(false);
  const [newsId, setNewsId] = useState<number>();
  const searchRef = useRef<HTMLDivElement>(null);
  const [scan, setScan] = useState<Session>();
  const [studyTab, setStudyTab] = useState('Материалы');
  const [courseId, selectCourse] = useState<number>();
  const [materials, showMaterials] = useState(false);
  const [taskId, selectTask] = useState<number>();
  const [assistant, showAssistant] = useState(false);
  const [firstQuizId, selectQuiz] = useState<number>();
  const selection = useTaskFilters();
  const [leaving, setLeaving] = useState<string>();
  const [mobile, setMobile] = useState(window.innerWidth <= 600);
  const [{ day, time }, tick] = useState(() => universityTime(new Date()));
  useEffect(() => {
    if (!searchOpen) return;
    function dismiss(event: PointerEvent) {
      if (!searchRef.current?.contains(event.target as Node)) { api.clearFeedback(); setSearchOpen(false); }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') { api.clearFeedback(); setSearchOpen(false); }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', escape); };
  }, [searchOpen]);
  useEffect(() => {
    const timer = window.setInterval(() => tick(universityTime(new Date())), 15000);
    const resize = () => setMobile(window.innerWidth <= 600);
    window.addEventListener('resize', resize);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', resize);
    };
  }, []);
  const base = '/portal/v1/groups/' + membership?.id + '/';

  const gradeProfile = useData(api, membership && !teacher && (page === 'grades' || page === 'exams') ? String(membership.id) : '',
    signal => portalGetAccount({ groupId: membership?.id }, sessionToken, signal));
  const { items: notices, toast, dismiss } = useNotices(api, membership?.id);
  const banner = toast && !inbox && page !== 'notices' && (
    <aside className="uf-notice-toast" role="status">
      <Bell size={20} aria-hidden />
      <button onClick={() => { dismiss(); navigate('notices'); }}>
        <strong>Новое уведомление</strong>
        <span>{toast.body}</span>
      </button>
      <button aria-label="Закрыть уведомление" onClick={dismiss}><X size={18} /></button>
    </aside>
  );
  const unread = notices?.filter((n) => !n.readAt).length;
  const quizPath = base + 'quizzes';
  const quizzes = useData(api, !teacher && group ? quizPath : '',
    signal => portalListQuizzes({ groupId: membership!.id }, api.token, signal));
  const [clock, resetClock] = useState(() => Date.now());
  useEffect(() => resetClock(Date.now()), [quizzes]);
  const activeTests = quizzes?.filter(quiz => quiz.attempts.some(attempt => attempt.score === null
    && Date.parse(attempt.deadline) > Date.parse(quiz.serverTime) + Date.now() - clock));
  const quizActive = !!activeTests?.length;
  const activeTest = activeTests?.find(quiz => firstQuizId === undefined || quiz.id === firstQuizId);
  const needsTasks = ['home', 'courses', 'tasks'].includes(page);
  const courses = useCourses(api, needsTasks || page === 'schedule' || (teacher && page === 'results') ? group : '');
  const tasks = useTasks(api, needsTasks ? courses : undefined);
  const course = courses?.find((c) => c.id === courseId);
  const updateKey = page === 'home' && !teacher && !newsOpen && courses?.length
    ? 'home-materials:' + courses.map(item => item.id).join(',')
    : '';
  const latest = useData(api, updateKey, async signal => {
    const results = await Promise.all((courses ?? []).map(async item => {
      const rows = await listCourseMaterialsForMember({ courseId: item.id }, api.token, signal);
      return rows.map(row => ({ ...row, course: item }));
    }));
    return results.flat().sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))[0];
  });
  const graded = tasks?.filter(t => t.myScore !== undefined || t.myOutcome).reverse();
  const task = tasks?.find((t) => t.id === taskId);
  const owner = teacher && course?.teacherUserId === user.id;
  const roster =
    membership &&
    ((teacher && (['attendance', 'profile', 'results', 'quizzes', 'threads'].includes(page) || !!taskId)) ||
      (membership.role === 'leader' && page === 'profile'))
      ? '/groups/v1/' + membership.id + '/members'
      : '';
  const members = useData(api, roster, () => api.get<Member[]>(roster));
  const exam = useUpcomingExam(api, page === 'home' && !taskId && !teacher ? group : '', day, time);
  const week = useSchedule(api, page === 'attendance' || page === 'home' ? group : '', day);
  const today = week?.filter((item) => item.date === day);
  const current = today?.find((lesson) => lesson.startsAt <= time && time < lesson.endsAt);
  const history = useAttendance(api, !teacher && ((current && page === 'home') || (mobile && page === 'attendance')) && !taskId ? group : '', time);
  const active = history?.find(
    (session) =>
      session.scheduleId === current?.id &&
      session.state === 'open' &&
      Date.parse(session.closesAt) > Date.now(),
  );
  const currentSession = active ?? history?.find(item => item.scheduleId === current?.id);
  function goBack(confirmed = false) {
    if (!confirmed && page === 'quizzes' && activeTest) {
      setLeaving('back');
      return;
    }
    if (page === 'threads' || page === 'faq') api.clearFeedback();
    const previous = returnPages.at(-1);
    setReturnPages(returnPages.slice(0, -1));
    changePage(previous || (membership ? 'home' : 'profile'));
  }

  function navigate(id: string, confirmed = false) {
    if (!confirmed && page === 'quizzes' && activeTest) {
      setLeaving(id);
      return;
    }
    setScan(undefined);
    setSearchOpen(false);
    if (inbox || searchOpen || page === 'search' || page === 'threads' || page === 'faq') api.clearFeedback();
    setReportProfile(id === 'report-profile');
    if (id === 'report-profile') id = 'threads';
    if (id === 'notifications') id = 'notices';
    if (id === 'help') id = 'faq';
    if (id === 'notices' && membership && !teacher && page !== 'more') {
      setInbox(true);
      return;
    }
    if (teacher && (id === 'home' || id === 'courses')) setTeacherScreen(id);
    if (id === page) {
      changePage(id);
      return;
    }
    const root = ['home', 'courses', 'tasks', 'schedule', 'more'].includes(id);
    setReturnPages(root ? [] : [...returnPages, page]);
    changePage(id);
  }

  function changePage(id: string) {
    setNoticeDestination(undefined);
    setAppeal(undefined);
    setStudyTab('Материалы');
    setNewsOpen(false);
    setNewsId(undefined);
    setInbox(false);
    selectQuiz(undefined);
    showMaterials(id.endsWith(':materials'));
    if (id.startsWith('course:')) {
      selectCourse(Number(id.split(':')[1]));
      setPage('courses');
      selectTask(undefined);
      showAssistant(false);
      window.scrollTo(0, 0);
      return;
    }
    setPage(id as HomeDestination);
    selectCourse(undefined);
    selectTask(undefined);
    showAssistant(false);
    window.scrollTo(0, 0);
  }
  function openNotice(target: NoticeDestination) {
    if (target.kind === 'quiz') return openQuiz(target.id);
    navigate(target.kind === 'thread' ? 'threads' : 'grades');
    setNoticeDestination(target);
  }
  function openQuiz(id: number) {
    navigate('quizzes');
    selectQuiz(id);
  }
  function open(task: Assignment) {
    if (page === 'search' || searchOpen) setPage('tasks');
    setSearchOpen(false);
    selectCourse(task.courseId);
    selectTask(task.id);
    window.scrollTo(0, 0);
  }

  const name = [user.firstName, user.lastName].join(' ');
  const initials = user.firstName.slice(0, 1) + user.lastName.slice(0, 1);
  const title =
    (newsOpen ? 'Новости и события' : undefined) ||
    (taskId && !teacher ? 'Задание' : task?.title) ||
    (page === 'courses' && !teacher ? (course ? 'Курс' : 'Учёба') : course?.name) ||
    ({ exams: 'Оценки и экзамены', notices: 'Уведомления', channels: 'Подключённые мессенджеры', more: 'Ещё', settings: 'Настройки', search: 'Поиск', faq: 'Помощь и FAQ' } as Partial<Record<HomeDestination, string>>)[page] ||
    desktopNavigation.find((n) => n.id === page)?.label ||
    quickLinks.find((n) => n.id === page)?.label ||
    'Профиль';
  const chat = (
    <button className="live-chat student-home__assistant-shortcut" onClick={() => showAssistant(true)} title={quizActive ? 'ИИ-помощник недоступен во время теста' : undefined}>
      <Mascot size="s" /> {quizActive ? 'Недоступен во время теста' : 'ИИ-помощник'}
    </button>
  );
  const assistantPanel = assistant && (quizActive
    ? <StudentDialog name="quiz-modal quiz-paused" label="Помощник на паузе" close={() => showAssistant(false)}>
      <h3>Помощник на паузе</h3>
      <p>У вас идёт тест. Помощник снова станет доступен, когда вы завершите попытку.{activeTests?.some(quiz => quiz.minutes > 0) && ' Таймер продолжает идти.'}</p>
      <button className="quiz-primary" onClick={() => showAssistant(false)}>Понятно</button>
    </StudentDialog>
    : <StudentAssistant firstName={user.firstName} home={page === 'home'} mobile={mobile} onClose={() => showAssistant(false)} />);
  if (page === 'more' && !teacher && membership)
    return (
      <>
        <StudentMore firstName={user.firstName} group={group} day={day} navigation={moreNavigation}
          navigate={navigate} openAssistant={() => showAssistant(true)} />
        {assistantPanel}
      </>
    );

  const selectedTab = taskId || page === 'quizzes' ? 'tasks' : scheduleMobileNavigation.some(item => item.id === page) ? page : 'more';
  const dashboard = !newsOpen && !taskId && !teacher && membership && ['home', 'schedule', 'tasks', 'courses', 'attendance', 'grades', 'exams'].includes(page);
  const mobileHeader = mobile && (dashboard || page === 'threads' || page === 'faq') && !courseId && (
    <>
      <div className="student-home__profile-mobile">
        <button className="student-home__profile-mobile-account" onClick={() => navigate('profile')}>
          {gradeProfile?.avatar ? <img src={gradeProfile.avatar} alt="" /> : <span className="dashboard-avatar">{initials}</span>}
          <span><b>{user.firstName}</b><small>{group} · {dayLabel(day).split(', ').pop()}</small></span>
        </button>
        <button className="student-home__mobile-assistant" aria-label="ИИ-помощник" onClick={() => showAssistant(true)}>
          <Mascot size="s" />
        </button>
        <button className="student-home__mobile-notifications" aria-label="Уведомления" onClick={() => navigate('notices')}>
          <img alt="" src="/design-system/figma-mobile/notification-outline.svg" />{!!unread && <i />}
        </button>
      </div>
      <button className="student-home__mobile-search" onClick={() => navigate('search')}>
        <img alt="" src="/design-system/figma-mobile/search-normal.svg" /> Поиск по UniFlow
      </button>
    </>
  );

  function content() {
    if (newsOpen) return <StudentNews userId={user.id} api={api} expanded selectedId={newsId} select={setNewsId} open={() => setNewsOpen(true)} back={() => setNewsOpen(false)} />;
    if (page === 'channels') return <Channels api={api} />;
    if (membership && (page === 'grades' || page === 'exams'))
      return (
        <StudentRecords
          sessionToken={sessionToken}
          groupId={membership.id}
          groupCode={group}
          key={`${membership.id}:${page}`}
          mobile={mobile}
          initialResult={noticeDestination?.kind === 'result' ? noticeDestination.result : undefined}
          semester={gradeProfile?.semester}
          onAssignment={item => { navigate('tasks'); open(item); }}
          onQuiz={openQuiz}
          onBack={goBack}
          initialTab={page === 'exams' ? 'exams' : 'grades'}
          api={api}
        />
      );
    if (['profile', 'settings', 'search'].includes(page))
      return (
        <StudentAccountScreens
          screen={page as 'profile' | 'settings' | 'search'}
          user={user}
          groups={groups}
          group={group}
          role={roleLabel}
          api={api}
          onNavigate={navigate} onBack={goBack}
          onSelectGroup={(id) => void api.run(() => changeGroup(id), '', false)}
          onSignOut={onSignOut}
          onOpenAssignment={open}
          onOpenQuiz={openQuiz}
        />
      );
    if (!membership)
      return (
        <section className="surface live-stack">
          <h2>{name}</h2>
          <p>{user.email}</p>
          <p>{roleLabel} · Нет доступных учебных групп</p>
          <SignOutButton onSignOut={onSignOut} />
        </section>
      );
    const portal = { api, base, teacher, userId: user.id, members, courses };
    if (page === 'results') return <RecordBook {...portal} />;
    if (page === 'threads') return <SupportScreens key="threads" initialThreadId={noticeDestination?.kind === 'thread' ? noticeDestination.id : undefined} reportProfile={reportProfile} groupId={membership.id} {...portal} appeal={appeal} onBack={() => {
      if (!appeal) return goBack();
      goBack();
      open(appeal.assignment);
    }} onHelp={() => navigate('faq')} />;
    if (page === 'faq') return <SupportScreens key="faq" groupId={membership.id} {...portal} initialView="faq" onBack={() => navigate('threads')} onHelp={() => navigate('faq')} />;
    if (page === 'quizzes')
      return (
        <Quizzes groupId={membership.id} firstQuizId={firstQuizId}
          {...portal}
        />
      );
    if (page === 'notices') return <Notifications api={api} groupId={membership.id} teacher={teacher} onOpen={openNotice} items={notices} close={goBack} settings={() => navigate('settings')} />;
    if (api.error && !courses && ['courses', 'tasks', 'grades'].includes(page)) return null;
    if (taskId) return task ? (
        <>
          <header className="student-assignment-back"><button
            aria-label="Назад"
            onClick={() => {
              selectTask(undefined);
              if (page !== 'courses') selectCourse(undefined);
            }}
          >
            <img src="/design-system/assignment/work-back.svg" alt="" />
          </button><span>Задание</span></header>
          {teacher ? <AssignmentPanel key={task.id} portalBase={base} api={api} task={task} owner={owner} student={false} members={members || []} /> : <StudentAssignment key={task.id} groupId={membership.id} onAppeal={context => { navigate('threads'); setAppeal({ ...context, assignment: task }); }} api={api} task={task} />}
        </>
      ) : tasks ? (
        <button onClick={() => navigate('tasks')}>Задание недоступно · К списку</button>
      ) : (
        <p>Загрузка задания…</p>
      );
    if (page === 'schedule') return <Calendar courses={courses} openCourse={id => navigate('course:' + id)} api={api} group={group} today={day} time={time} attend={session => session ? setScan(session) : navigate('attendance')} />;
    if (page === 'attendance' && !teacher && !mobile)
      return <AttendanceDesktop key={group + day} api={api} group={group} day={day} time={time}
        name={user.firstName} lessons={today} scan={setScan} help={() => navigate('threads')} />;
    if (page === 'attendance')
      return (
        <div className="student-attendance-page">
          <section className="student-home__hero attendance-hero"><Today session={currentSession} historyReady={!!history} items={today} time={time} attend={() => active && !active.mark ? setScan(active) : document.querySelector('.student-attendance-history')?.scrollIntoView()} /></section>
          <Attendance
          api={api}
          teacher={teacher}
          onScan={setScan}
          student={{ history, help: () => navigate('threads') }}
          lessons={today || []}
          group={group}
          members={members || []}
          userId={user.id}
        />
        </div>
      );
    if (page === 'tasks')
      return (
        <StudentTasks
          selection={selection}
          items={tasks}
          open={open}
          quizzes={teacher ? [] : quizzes}
          failed={!!api.error}
          tests={id => {
            navigate('quizzes');
            selectQuiz(id);
          }}
        />
      );
    if (page === 'courses') {
      if (!courses) return <p>Загрузка курсов…</p>;
      return <StudentStudy tab={studyTab} setTab={setStudyTab} api={api} group={group} courses={courses} course={course} tasks={tasks} select={selectCourse} open={open} />;
    }
    const changed = today?.find(item => item.roomChanged && item.endsAt > time);
    const later = today?.filter((item) => item.endsAt > time).slice(1);
    const upcoming = tasks
      ?.filter(
        (t) =>
          Date.parse(t.dueAt) > Date.now() &&
          t.mySubmissionState !== 'submitted' &&
          !t.myOutcome &&
          t.myScore === undefined &&
          t.mySubmissionState !== 'accepted',
      )
      .slice(0, 3);
    return (
      <div className="student-home__grid">
        <section className="student-home__day-column">
          <section className="student-home__hero">
            {mobileHeader}
            <div className="student-home__greeting">
              <h1>Привет, {user.firstName}!</h1>
              <p>
                {fullDayLabel(day)} · {group}
              </p>
            </div>
            {today?.length === 0 ? (
              <MascotWidget title="Сегодня пар нет" description="Выдохни и отдохни. Восстановление тоже важно." />
            ) : (
              <Today session={currentSession} historyReady={!!history} items={today} time={time} attend={() => active && !active.mark ? setScan(active) : navigate('attendance')} />
            )}
          </section>
          <section className="student-home__section student-home__schedule-section">
            <div className="student-home__section-heading">
              <h2>{today?.length === 0 ? 'План на неделю' : 'Далее сегодня'}</h2>
              <button onClick={() => navigate('schedule')}>Расписание</button>
            </div>
            {today?.length !== 0 && later && (later.length ? <Lessons items={later} /> : <p>Других занятий сегодня нет</p>)}
          </section>
          <section className="student-home__section student-home__news-section">
            <div className="student-home__section-heading">
              <h2>Новости и события</h2>
              <button onClick={() => { setNewsId(undefined); setNewsOpen(true); }}>Все</button>
            </div>
            <StudentNews userId={user.id} api={api} expanded={false} selectedId={newsId} select={setNewsId} open={() => setNewsOpen(true)} back={() => setNewsOpen(false)} />
          </section>
        </section>
        <aside className="student-home__study-column">
          {changed && <button className="student-home__schedule-alert" onClick={() => navigate('schedule')}>
            <img src="/design-system/news/alert.svg" alt="" />
            <span><b>Аудитория изменена</b><small>{changed.subject} · {changed.startsAt.slice(0, 5)} · {changed.room}</small></span>
          </button>}
          <section className="student-home__section student-home__assignments-section">
            <div className="student-home__section-heading">
              <h2>Ближайшие задания</h2>
              <button onClick={() => navigate('tasks')}>Все задания</button>
            </div>
            <TaskRows compact items={upcoming} open={open} />
          </section>
          {!teacher && (exam || !!graded?.length) && (
            <section className="student-home__section student-home__grades-section">
              <div className="student-home__section-heading">
                <h2>Оценки и экзамены</h2>
                <button onClick={() => navigate('grades')}>Все</button>
              </div>
              <div className="student-home__grade-grid">
                {exam && (
                  <button className="student-home__grade-card student-home__exam-card" onClick={() => navigate('exams')}>
                    <div>Экзамен<span className="student-home__artwork"><Artwork name="exam" /></span></div>
                    <strong>{new Date(exam.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</strong>
                    <b>{exam.subject}</b>
                    <small>{[exam.startsAt.slice(0, 5), exam.room].filter(Boolean).join(' · ')}</small>
                  </button>
                )}
                {graded?.slice(0, exam ? 1 : 2).map(item => (
                  <button className="student-home__grade-card" key={item.id} onClick={() => open(item)}>
                    <div>Оценка<span className="student-home__artwork"><Artwork name="practice" /></span></div>
                    <strong>{item.myScore ?? (item.myOutcome === 'passed' ? 'Зачёт' : 'Незачёт')}</strong>
                    <b>{item.title}</b>
                    <small>{item.courseName}</small>
                  </button>
                ))}
              </div>
            </section>
          )}
          {latest && <section className="student-home__section student-home__course-update">
            <div className="student-home__section-heading">
              <h2>Новое в курсах</h2>
              <button onClick={() => navigate('courses')}>Все курсы</button>
            </div>
            <button className="student-home__course-update-row" onClick={() => navigate(`course:${latest.course.id}`)}>
              <LessonArt subject={latest.course.name} />
              <span><b>{latest.course.name}</b><small>Новый материал · {latest.title}</small></span>
              <span aria-hidden="true">→</span>
            </button>
          </section>}
          <button className="student-home__ai-promo" onClick={() => showAssistant(true)}>
            <span><b>ИИ-помощник</b><small>Что нужно сдать сегодня?</small><span>Спросить</span></span>
            <Mascot size="l" />
          </button>
          <section className="student-home__section student-home__quick-links">
            <h2>Быстрые ссылки</h2>
            {quickLinks.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => navigate(id)}>
                <Icon size={20} aria-hidden="true" />
                {label}
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            ))}
          </section>
        </aside>
      </div>
    );
  }
  if (!teacher && !taskId && !newsOpen && (page === 'profile' || page === 'settings' || page === 'channels')) {
    return <>{banner}<StudentAccountScreens key={page} screen={page} mobile={mobile} user={user} groups={groups}
      group={group} role={roleLabel} api={api} onNavigate={navigate} onBack={goBack}
      onSelectGroup={id => void api.run(() => changeGroup(id), '', false)}
      onSignOut={onSignOut} onOpenAssignment={open} /></>;
  }
  if (teacher && membership)
    return (
      <>
        {banner}
        {['profile', 'settings', 'search'].includes(page) ? (
          <div className="student-home live-workspace">
            <main className="student-home__main">
              <div className="student-home__content">
                <StudentAccountScreens
                  screen={page as 'profile' | 'settings' | 'search'}
                  user={user}
                  groups={groups}
                  group={group}
                  role={roleLabel}
                  api={api}
                  onNavigate={navigate} onBack={goBack}
                  onSelectGroup={(id) => void api.run(() => changeGroup(id), '', false)}
                  onSignOut={onSignOut}
                  onOpenAssignment={open}
                />
              </div>
            </main>
          </div>
        ) : page === 'channels' ? (
          <main className="live-stack">
            <button onClick={() => navigate('settings')}>← Настройки</button>
            <Feedback api={api} />
            <Channels api={api} />
          </main>
        ) : page === 'threads' || page === 'faq' ? (
          <div className="student-home live-workspace">
            <main className="student-home__main">
              <div className="student-home__content">
              <SupportScreens
                key={page}
                initialThreadId={noticeDestination?.kind === 'thread' ? noticeDestination.id : undefined} reportProfile={reportProfile}
                authorName={name}
                api={api}
                groupId={membership.id}
                userId={user.id}
                teacher
                members={members}
                initialView={page === 'faq' ? 'faq' : 'threads'}
                onBack={goBack}
                onHelp={() => navigate('faq')}
              />
              </div>
            </main>
          </div>
        ) : page === 'notices' ? (
          <div className="student-home live-workspace">
            <main className="student-home__main">
              <header className="student-home__topbar"><h1>Уведомления</h1></header>
              <div className="student-home__content"><Notifications api={api} groupId={membership.id} teacher={teacher} onOpen={openNotice} items={notices} /></div>
            </main>
          </div>
        ) : (
          <TeacherScreens firstName={user.firstName} onAction={navigate} mobile={mobile} key={membership.id} initialCourse={courseId} initialTask={taskId} materialsFirst={materials}
            onNavigate={setTeacherScreen} initialScreen={courseId ? 'courses' : page === 'schedule' ? 'schedule' : page === 'tasks' ? 'review' : teacherScreen} api={api} userId={user.id} groupCode={group} membershipId={membership.id} />
        )}
        {['profile', 'settings', 'notices', 'search', 'faq', 'threads', 'channels'].includes(page) && (
          <div className="teacher-workspace teacher-account-navigation" data-learning="account">
            <TeacherNavigation key={page} onAction={navigate} onSelect={screen => {
              navigate('home');
              setTeacherScreen(screen);
            }} />
          </div>
        )}
      </>
    );
  return (
    <div className={`student-home live-workspace${page === 'home' ? ' student-landing' : ''}`}>
      {banner}
      <NavigationSidebar
        caption={'ВятГУ · ' + roleLabel}
        brand="UniFlow"
        selectedId={taskId ? 'tasks' : page}
        groups={[
          {
            title: 'Учёба',
            items: desktopNavigation
              .filter((item) => !teacher || item.id !== 'grades')
              .map(({ icon, ...item }) => ({
                ...item,
                icon: (
                  <img
                    alt=""
                    src={`/design-system/${navigationIcon(item.id, item.id === page, icon, true)}`}
                  />
                ),
              })),
          },
          { title: 'Университет', items: [
            { id: 'threads', label: 'Обращения', icon: <img alt="" src="/design-system/figma-mobile/message-question.svg" /> },
            { id: 'faq', label: 'Помощь и FAQ', icon: <img alt="" src="/design-system/figma-mobile/info-circle.svg" /> },
          ] },
        ]}
        account={
          <>
            <button className="student-home__sidebar-settings" onClick={() => navigate('settings')}>
              <img alt="" src="/design-system/figma-mobile/setting-2.svg" /> Настройки
            </button>
            <div className="student-home__account">
              <button onClick={() => navigate('profile')}><UserRound size={20} />Мой профиль</button>
            </div>
          </>
        }
        onSelect={navigate}
        className="student-home__sidebar"
      />
      <main className="student-home__main">
        {page !== 'quizzes' && !newsOpen && !(page === "courses" && courseId && !taskId) && <header className="student-home__topbar">
          <h1 className="student-home__desktop-title">{title}</h1>
          <div className="student-home__search-container" ref={searchRef}>
            {searchOpen && !mobile ? <div className="student-account search-popover-root"><SearchPage compact onOpenQuiz={openQuiz} api={api} user={user} groups={groups} group={group} onNavigate={navigate} onOpenAssignment={open} /></div> : <button className="student-home__search" onClick={() => { if (mobile) navigate('search'); else { api.clearFeedback(); setSearchOpen(true); } }} aria-label="Поиск"><img alt="" src="/design-system/news/search.svg" /><span>Поиск по UniFlow</span></button>}
          </div>
          {chat}
          <button className="student-home__icon-action" disabled={!membership} onClick={() => navigate('notices')} aria-label="Уведомления"><img alt="" src="/design-system/news/notification.svg" />{unread ? <span>{unread}</span> : null}</button>
          <button className="student-home__profile-shortcut" onClick={() => navigate('profile')}>
            {gradeProfile?.avatar ? <img src={gradeProfile.avatar} alt="" /> : <span className="dashboard-avatar">{initials}</span>}
            <span><b>{user.firstName}</b><small>{roleLabel} · {group}</small></span>
          </button>
        </header>}
        <div className={`student-home__content live-stack${newsOpen ? " news-page" : ""}${dashboard ? ' student-dashboard' : ''}`}>
          {mobileHeader && page !== 'home' && <section className="student-home__hero">{mobileHeader}</section>}
          {!dashboard && !['results', 'threads', 'faq', 'grades', 'exams', 'quizzes', 'notices'].includes(page) && (page !== 'home' || taskId) && <h1 className="live-mobile-title">{title}</h1>}
          {page === 'quizzes' && <header className="study-back quiz-back"><button aria-label="Назад" onClick={() => goBack()}><img alt="" src="/design-system/study/back.svg" /></button>{activeTest?.title ?? 'Тест'}</header>}
          {page === 'results' && !teacher && (
            <header className="record-book-header">
              <button onClick={() => goBack()} aria-label="Назад"><ArrowLeft size={20} /></button>
              <h1>Зачётка</h1>
              <button disabled={api.busy} onClick={api.retry} aria-label="Обновить"><RefreshCw size={18} /></button>
            </header>
          )}
          {(page === 'channels' || (page === 'results' && teacher)) && (
            <div className="live-actions">
              <button onClick={() => goBack()}>← Назад</button>
              <button disabled={api.busy} onClick={api.retry}>
                Обновить
              </button>
            </div>
          )}
          {!inbox && !searchOpen && page !== 'search' && page !== 'threads' && page !== 'faq' && <Feedback api={api} />}
          {content()}
        </div>
      </main>
      <BottomNavigation
        items={scheduleMobileNavigation}
        selectedId={selectedTab}
        onSelect={navigate}
        className="student-home__bottom-nav"
      />
      <nav className="student-home__figma-bottom-nav" aria-label="Основная навигация">
        {scheduleMobileNavigation.map((item) => (
          <button
            key={item.id}
            aria-current={selectedTab === item.id ? 'page' : undefined}
            className={selectedTab === item.id ? 'is-selected' : ''}
            onClick={() => navigate(item.id)}
          >
            <img alt="" src={page === 'home' ? `/design-system/news/tab-${item.id}.svg` : item.id === 'more' ? '/design-system/figma-mobile/more-square.svg' : `/design-system/account/tab-${item.id}.svg`} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      {scan && <RollCall api={api} group={group} session={scan} close={() => setScan(undefined)} navigate={navigate} />}
      {inbox && membership && <InboxDialog api={api} groupId={membership.id} teacher={teacher} onOpen={openNotice} items={notices} mobile={mobile} home={page === 'home' && !taskId && !newsOpen}
        close={() => { api.clearFeedback(); setInbox(false); }} settings={() => { setInbox(false); navigate('settings'); }} />}
      {assistantPanel}
      {leaving && <StudentDialog name="quiz-modal" label="Выйти из теста?" close={() => setLeaving(undefined)}>
        <h3>Выйти из теста?</h3>
        <p>Время продолжит идти. Ответы без подтверждения сервера нужно синхронизировать до конца попытки.</p>
        <button className="quiz-primary" onClick={() => {
          setLeaving(undefined);
          if (leaving === 'back') goBack(true);
          else navigate(leaving, true);
        }}>Выйти из теста</button>
        <button className="quiz-secondary" onClick={() => setLeaving(undefined)}>Вернуться к тесту</button>
      </StudentDialog>}
    </div>
  );
}
