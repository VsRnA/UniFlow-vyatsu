import { StudentTasks, TaskRows } from './StudentTasks';
import { Channels, RecordBook, Notifications, Quizzes, Threads, type Notification } from './Portal';
import { useState, useEffect } from 'react';
import { Home, CalendarDays, BookOpen, Check, UserRound, Search, Bell } from 'lucide-react';
import { BottomNavigation, Mascot, NavigationSidebar, type NavigationLink } from '../../../shared/ui';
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
import { Today, Calendar, Lessons, useSchedule } from './LiveSchedule';
import { StudentAssistant } from './StudentAssistant';
import { Attendance } from './Attendance';
import { AssignmentPanel, CoursePanel, CourseSearch, Notices } from './Learning';
import StudentRecords from './StudentRecords';
import StudentAccountScreens from './StudentAccountScreens';
import TeacherScreens from './TeacherScreens';
import SupportScreens from './SupportScreens';
import './student-home.css';
import { StudentMore } from './StudentMore';

const navigation: NavigationLink[] = [
  { id: 'home', label: 'Главная', icon: <Home size={20} /> },
  { id: 'schedule', label: 'Расписание', icon: <CalendarDays size={20} /> },
  { id: 'courses', label: 'Курсы', icon: <BookOpen size={20} /> },
  { id: 'tasks', label: 'Задания', icon: <Check size={20} /> },
  { id: 'profile', label: 'Профиль', icon: <UserRound size={20} /> },
];
const portalLinks = [
  { id: 'results', label: 'Зачётка' },
  { id: 'quizzes', label: 'Тесты' },
  { id: 'threads', label: 'Обращения' },
  { id: 'notices', label: 'Уведомления' },
];
const desktopNavigation = [
  { id: 'home', label: 'Главная', icon: 'home-2.svg' },
  { id: 'schedule', label: 'Расписание', icon: 'calendar.svg' },
  { id: 'courses', label: 'Курсы', icon: 'book.svg' },
  { id: 'tasks', label: 'Задания', icon: 'note.svg' },
  { id: 'grades', label: 'Оценки за работы', icon: 'award.svg' },
  { id: 'attendance', label: 'Посещаемость', icon: 'clock.svg' },
];
function navigationIcon(id: string, selected: boolean, fallback: string, desktop = false) {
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
        {!api.error && 'Загрузка профиля…'} <button onClick={onSignOut}>Выйти</button>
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
  const [page, setPage] = useState<HomeDestination>(group ? 'home' : 'profile');
  const [courseId, selectCourse] = useState<number>();
  const [materials, showMaterials] = useState(false);
  const [taskId, selectTask] = useState<number>();
  const [assistant, showAssistant] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [mobile, setMobile] = useState(window.innerWidth <= 600);
  const [{ day, time }, tick] = useState(() => universityTime(new Date()));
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
  const noticePath = base + 'notices';
  const notices = useData(
    api,
    group && ['home', 'profile', 'notices'].includes(page) ? noticePath + page : '',
    () => api.get<Notification[]>(noticePath),
  );
  const unread = notices?.filter((n) => !n.readAt).length;
  const needsTasks = ['home', 'courses', 'tasks', 'grades'].includes(page);
  const courses = useCourses(api, needsTasks || (teacher && page === 'results') ? group : '');
  const tasks = useTasks(api, needsTasks ? courses : undefined);
  const course = courses?.find((c) => c.id === courseId);
  const graded = tasks?.filter((t) => t.myScore !== undefined || t.myOutcome);
  const task = tasks?.find((t) => t.id === taskId);
  const owner = teacher && course?.teacherUserId === user.id;
  const roster =
    membership &&
    ((teacher && (['attendance', 'profile', 'results', 'quizzes', 'threads'].includes(page) || !!taskId)) ||
      (membership.role === 'leader' && page === 'profile'))
      ? '/groups/v1/' + membership.id + '/members'
      : '';
  const members = useData(api, roster, () => api.get<Member[]>(roster));
  const week = useSchedule(api, page === 'attendance' || page === 'home' ? group : '', day);
  const today = week?.filter((item) => item.date === day);
  const current = today?.find((lesson) => lesson.startsAt <= time && time < lesson.endsAt);
  const history = useAttendance(api, current && !teacher && page === 'home' && !taskId ? group : '', time);
  const active = history?.find(
    (session) =>
      session.scheduleId === current?.id &&
      session.state === 'open' &&
      Date.parse(session.closesAt) > Date.now(),
  );
  function navigate(id: string) {
    showMaterials(id.endsWith(':materials'));
    if (id.startsWith('course:')) {
      selectCourse(Number(id.split(':')[1]));
      setPage('courses');
      selectTask(undefined);
      showAssistant(false);
      window.scrollTo(0, 0);
      return;
    }
    if (id === 'notifications') id = 'notices';
    if (id === 'help') id = 'faq';
    setPage(id as HomeDestination);
    selectCourse(undefined);
    selectTask(undefined);
    showAssistant(false);
    window.scrollTo(0, 0);
  }
  function open(task: Assignment) {
    if (page === 'search') setPage('tasks');
    selectCourse(task.courseId);
    selectTask(task.id);
    window.scrollTo(0, 0);
  }
  const name = [user.firstName, user.lastName].join(' ');
  const title =
    task?.title ||
    course?.name ||
    ({ channels: 'Подключённые мессенджеры', more: 'Ещё', exams: 'Экзамены', settings: 'Настройки', search: 'Поиск', faq: 'Помощь и FAQ' } as Partial<Record<HomeDestination, string>>)[page] ||
    desktopNavigation.find((n) => n.id === page)?.label ||
    portalLinks.find((n) => n.id === page)?.label ||
    'Профиль';
  const chat = (
    <button className="live-chat" disabled={quizActive} onClick={() => showAssistant(true)} title={quizActive ? 'ИИ-помощник недоступен во время теста' : undefined}>
      <Mascot size="s" /> {quizActive ? 'Недоступен во время теста' : 'ИИ-помощник'}
    </button>
  );
  if (page === 'more' && !teacher && membership)
    return (
      <>
        <StudentMore firstName={user.firstName} group={group} day={day} navigation={moreNavigation}
          navigate={navigate} openAssistant={() => showAssistant(true)} />
        {assistant && <StudentAssistant home={false} mobile={mobile} onClose={() => showAssistant(false)} />}
      </>
    );

  const dashboard = !taskId && !teacher && membership && ['home', 'schedule', 'tasks'].includes(page);
  const mobileHeader = mobile && dashboard && (
    <>
      <div className="student-home__profile-mobile">
        <button className="student-home__profile-mobile-account" onClick={() => navigate('profile')}>
          <UserRound size={44} />
          <span><b>{user.firstName}</b><small>{group} · {dayLabel(day).split(', ').pop()}</small></span>
        </button>
        <button className="student-home__mobile-assistant" aria-label="ИИ-помощник" onClick={() => showAssistant(true)}>
          <Mascot size="s" />
        </button>
        <button className="student-home__mobile-notifications" aria-label="Уведомления" onClick={() => navigate('notices')}>
          <Bell size={22} />{!!unread && <i />}
        </button>
      </div>
      <button className="student-home__mobile-search" onClick={() => navigate('search')}>
        <Search size={20} /> Поиск по UniFlow
      </button>
    </>
  );

  function content() {
    if (page === 'channels') return <Channels api={api} />;
    if (page === 'grades' || page === 'exams')
      return (
        <StudentRecords
          sessionToken={sessionToken}
          groupId={membership!.id}
          groupCode={group}
          initialTab={page === 'exams' ? 'exams' : 'grades'}
          onBack={() => navigate('home')}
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
          onNavigate={navigate}
          onSelectGroup={(id) => void api.run(() => changeGroup(id), '', false)}
          onSignOut={onSignOut}
          onOpenAssignment={open}
        />
      );
    if (!membership)
      return (
        <section className="surface live-stack">
          <h2>{name}</h2>
          <p>{user.email}</p>
          <p>{roleLabel} · Нет доступных учебных групп</p>
          <button className="secondary-button" onClick={onSignOut}>
            Выйти
          </button>
        </section>
      );
    const portal = { api, base, teacher, userId: user.id, members, courses };
    if (page === 'results') return <RecordBook {...portal} />;
    if (page === 'threads') return <SupportScreens {...portal} onHelp={() => navigate('faq')} />;
    if (page === 'faq') return <SupportScreens {...portal} initialView="faq" onBack={() => navigate('threads')} onHelp={() => navigate('threads')} />;
    if (page === 'quizzes')
      return (
        <Quizzes
          {...portal}
          onTestActiveChange={(active) => {
            setQuizActive(active);
            if (active) showAssistant(false);
          }}
        />
      );
    if (page === 'notices') return <Notifications api={api} base={base} items={notices} />;
    if (api.error && !courses && ['courses', 'tasks', 'grades'].includes(page)) return null;
    if (taskId)
      return task ? (
        <>
          <button
            onClick={() => {
              selectTask(undefined);
              if (page !== 'courses') selectCourse(undefined);
            }}
          >
            ← Назад
          </button>
          <AssignmentPanel
            key={task.id}
            portalBase={base}
            api={api}
            task={task}
            owner={owner}
            student={!teacher}
            members={members || []}
          />
        </>
      ) : tasks ? (
        <button onClick={() => navigate('tasks')}>Задание недоступно · К списку</button>
      ) : (
        <p>Загрузка задания…</p>
      );
    if (page === 'schedule') return <Calendar api={api} group={group} today={day} time={time} attend={() => navigate('attendance')} />;
    if (page === 'attendance')
      return (
        <Attendance
          api={api}
          teacher={teacher}
          lessons={today || []}
          group={group}
          members={members || []}
          userId={user.id}
        />
      );
    if (page === 'tasks')
      return (
        <StudentTasks items={tasks} open={open} tests={() => navigate('quizzes')} />
      );
    if (page === 'courses') {
      if (course)
        return (
          <>
            <button onClick={() => selectCourse(undefined)}>← Все курсы</button>
            <CoursePanel materialsFirst={materials} api={api} course={course} owner={owner} tasks={tasks} open={open} />
          </>
        );
      if (!courses) return <p>Загрузка курсов…</p>;
      return <CourseSearch api={api} courses={courses} tasks={tasks} selectCourse={selectCourse} open={open} />;
    }
    const later = today?.filter((item) => item.endsAt > time).slice(1);
    const upcoming = tasks
      ?.filter(
        (t) =>
          Date.parse(t.dueAt) > Date.now() &&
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
                {dayLabel(day)} · {group}
              </p>
            </div>
            <Today session={active} items={today} time={time} attend={() => navigate('attendance')} />
          </section>
          <section className="student-home__section student-home__schedule-section">
            <div className="student-home__section-heading">
              <h2>Далее сегодня</h2>
              <button onClick={() => navigate('schedule')}>Расписание</button>
            </div>
            {later && (later.length ? <Lessons items={later} /> : <p>Других занятий сегодня нет</p>)}
          </section>
          <section className="student-home__section student-home__news-section">
            <div className="student-home__section-heading">
              <h2>Объявления</h2>
              <button onClick={() => navigate('notices')}>Уведомления{unread ? ' · ' + unread : ''}</button>
            </div>
            <Notices api={api} courses={[]} university />
          </section>
        </section>
        <aside className="student-home__study-column">
          <section className="student-home__section student-home__assignments-section">
            <div className="student-home__section-heading">
              <h2>Ближайшие задания</h2>
              <button onClick={() => navigate('tasks')}>Все задания</button>
            </div>
            <TaskRows compact items={upcoming} open={open} />
          </section>
          {!teacher && !!graded?.length && (
            <section className="student-home__section student-home__grades-section">
              <div className="student-home__section-heading">
                <h2>Оценки за работы</h2>
                <button onClick={() => navigate('grades')}>Все →</button>
              </div>
              <TaskRows items={graded.slice(0, 2)} open={open} />
            </section>
          )}
          <section className="student-home__section live-actions student-home__ai-promo">
            {chat}
            {portalLinks.slice(0, 3).map((link) => (
              <button key={link.id} onClick={() => navigate(link.id)}>
                {link.label} →
              </button>
            ))}
            <button onClick={() => navigate('attendance')}>Посещаемость →</button>
          </section>
        </aside>
      </div>
    );
  }
  if (teacher && membership)
    return (
      <>
        {['profile', 'settings', 'search'].includes(page) ? (
          <div className="student-home live-workspace">
            <main className="student-home__main">
              <header className="student-home__topbar"><h1>{page === 'profile' ? 'Профиль' : page === 'settings' ? 'Настройки' : 'Поиск'}</h1></header>
              <div className="student-home__content">
                <StudentAccountScreens
                  screen={page as 'profile' | 'settings' | 'search'}
                  user={user}
                  groups={groups}
                  group={group}
                  role={roleLabel}
                  api={api}
                  onNavigate={navigate}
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
              <SupportScreens
                api={api}
                base={base}
                userId={user.id}
                teacher
                members={members}
                initialView={page === 'faq' ? 'faq' : 'threads'}
                onBack={() => navigate('profile')}
                onHelp={() => navigate('faq')}
              />
            </main>
          </div>
        ) : page === 'notices' ? (
          <div className="student-home live-workspace">
            <main className="student-home__main">
              <header className="student-home__topbar"><h1>Уведомления</h1></header>
              <div className="student-home__content"><Notifications api={api} base={base} items={notices} /></div>
            </main>
          </div>
        ) : (
          <TeacherScreens key={membership.id} initialCourse={courseId} initialTask={taskId} materialsFirst={materials}
            initialScreen={courseId ? 'courses' : page === 'schedule' ? 'schedule' : page === 'tasks' ? 'review' : 'home'} api={api} userId={user.id} groupCode={group} membershipId={membership.id} />
        )}
        <div className="student-home__teacher-actions">
          {['profile', 'settings', 'notices', 'search', 'faq', 'threads', 'channels'].includes(page) &&
            <button onClick={() => navigate('home')}>Главная</button>}
          <button onClick={() => navigate('search')} aria-label="Поиск"><Search size={18} /></button>
          <button onClick={() => navigate('notices')} aria-label="Уведомления"><Bell size={18} /></button>
          <button onClick={() => navigate('profile')} aria-label="Профиль"><UserRound size={18} /></button>
          <button className="live-chat" disabled={quizActive} onClick={() => showAssistant(true)}><Mascot size="s" />{quizActive ? 'Недоступен во время теста' : 'ИИ-помощник'}</button>
        </div>
        {assistant && <StudentAssistant home={page === 'home'} mobile={mobile} onClose={() => showAssistant(false)} />}
      </>
    );
  return (
    <div className="student-home live-workspace">
      <NavigationSidebar
        caption={membership ? group + ' · ' + roleLabel : roleLabel}
        brand="UniFlow"
        selectedId={page}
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
        ]}
        account={
          <button onClick={() => navigate('profile')}>
            {name} · {group}
          </button>
        }
        onSelect={navigate}
        className="student-home__sidebar"
      />
      <main className="student-home__main">
        <header className="student-home__topbar">
          <h1 className="student-home__desktop-title">{title}</h1>
          <button className="student-home__search" onClick={() => navigate('search')} aria-label="Поиск"><Search size={18} /><span>Поиск по UniFlow</span></button>
          <button className="student-home__icon-action" onClick={() => navigate('notices')} aria-label="Уведомления"><Bell size={18} />{unread ? <span>{unread}</span> : null}</button>
          {chat}
          <button onClick={() => navigate('profile')}>
            {name} · {group}
          </button>
        </header>
        <div className={`student-home__content live-stack${dashboard ? ' student-dashboard' : ''}`}>
          {mobileHeader && page !== 'home' && <section className="student-home__hero">{mobileHeader}</section>}
          {!dashboard && (page !== 'home' || taskId) && <h1 className="live-mobile-title">{title}</h1>}
          {portalLinks.some((link) => link.id === page) && (
            <div className="live-actions">
              <button onClick={() => navigate('profile')}>← Профиль</button>
              <button disabled={api.busy} onClick={api.retry}>
                Обновить
              </button>
            </div>
          )}
          <Feedback api={api} />
          {content()}
        </div>
      </main>
      <BottomNavigation
        items={scheduleMobileNavigation}
        selectedId={page}
        onSelect={navigate}
        className="student-home__bottom-nav"
      />
      <nav className="student-home__figma-bottom-nav" aria-label="Основная навигация">
        {scheduleMobileNavigation.map((item) => (
          <button
            key={item.id}
            aria-current={page === item.id ? 'page' : undefined}
            className={page === item.id ? 'is-selected' : ''}
            onClick={() => navigate(item.id)}
          >
            <img alt="" src={item.id === 'more' ? '/design-system/figma-mobile/more-square.svg' : `/design-system/account/tab-${item.id}.svg`} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      {assistant && (
        <StudentAssistant home={page === 'home'} mobile={mobile} onClose={() => showAssistant(false)} />
      )}
    </div>
  );
}
