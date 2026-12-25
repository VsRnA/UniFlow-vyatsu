import { useState, useEffect } from 'react';
import { Home, CalendarDays, BookOpen, Check, UserRound } from 'lucide-react';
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
import { Today, Calendar, useSchedule } from './LiveSchedule';
import { StudentAssistant } from './StudentAssistant';
import { Attendance } from './Attendance';
import { AssignmentPanel, CoursePanel, Tasks, Notices } from './Learning';
import './student-home.css';

const navigation: NavigationLink[] = [
  { id: 'home', label: 'Главная', icon: <Home size={20} /> },
  { id: 'schedule', label: 'Расписание', icon: <CalendarDays size={20} /> },
  { id: 'courses', label: 'Курсы', icon: <BookOpen size={20} /> },
  { id: 'tasks', label: 'Задания', icon: <Check size={20} /> },
  { id: 'profile', label: 'Профиль', icon: <UserRound size={20} /> },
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
  label: item.id === 'courses' ? 'Учёба' : item.id === 'profile' ? 'Ещё' : item.label,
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
  const teacher = membership?.role === 'teacher';
  const [page, setPage] = useState<HomeDestination>(group ? 'home' : 'profile');
  const [courseId, selectCourse] = useState<number>();
  const [taskId, selectTask] = useState<number>();
  const [assistant, showAssistant] = useState(false);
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
  const courses = useCourses(api, ['profile', 'attendance', 'schedule'].includes(page) ? '' : group);
  const tasks = useTasks(api, courses);
  const course = courses?.find((c) => c.id === courseId);
  const graded = tasks?.filter((t) => t.myScore !== undefined || t.myOutcome);
  const task = tasks?.find((t) => t.id === taskId);
  const owner = teacher && course?.teacherUserId === user.id;
  const roster =
    membership &&
    ((teacher && (page === 'attendance' || page === 'profile' || !!taskId)) ||
      (membership.role === 'leader' && page === 'profile'))
      ? '/groups/v1/' + membership.id + '/members'
      : '';
  const members = useData(api, roster, () => api.get<Member[]>(roster));
  const week = useSchedule(api, page === 'attendance' || page === 'home' ? group : '', day);
  const today = week?.filter((item) => item.date === day);
  const current = today?.find((lesson) => lesson.startsAt <= time && time < lesson.endsAt);
  const history = useAttendance(api, current && !teacher && page === 'home' && !taskId ? group : '');
  const active = history?.find(
    (session) =>
      session.scheduleId === current?.id &&
      session.state === 'open' &&
      Date.parse(session.closesAt) > Date.now(),
  );
  function navigate(id: string) {
    setPage(id as HomeDestination);
    selectCourse(undefined);
    selectTask(undefined);
    showAssistant(false);
    window.scrollTo(0, 0);
  }
  function open(task: Assignment) {
    selectCourse(task.courseId);
    selectTask(task.id);
    window.scrollTo(0, 0);
  }
  const name = [user.firstName, user.lastName].join(' ');
  const title =
    task?.title || course?.name || desktopNavigation.find((n) => n.id === page)?.label || 'Профиль';
  const chat = (
    <button className="live-chat" onClick={() => showAssistant(true)}>
      <Mascot size="s" /> ИИ-помощник
    </button>
  );
  function content() {
    if (page === 'profile' || !membership)
      return (
        <section className="surface live-stack">
          <h2>{name}</h2>
          <p>{user.email}</p>
          <p>
            {membership &&
              { teacher: 'Преподаватель', leader: 'Староста', student: 'Студент' }[membership.role]}
          </p>
          {membership ? (
            <label>
              Учебная группа{' '}
              <select
                disabled={api.busy}
                value={membership.id}
                onChange={(event) => {
                  const id = Number(event.target.value);
                  void api.run(() => changeGroup(id), '', false);
                }}
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.code}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p>Нет доступных групп</p>
          )}
          {membership && (
            <>
              <button onClick={() => navigate('attendance')}>Посещаемость</button>
              {!teacher && <button onClick={() => navigate('grades')}>Оценки за работы</button>}
            </>
          )}
          {members?.map((m) => (
            <p key={m.userId}>
              {m.lastName} {m.firstName} · {m.role}
            </p>
          ))}
          {chat}
          <button className="secondary-button" onClick={onSignOut}>
            Выйти
          </button>
        </section>
      );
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
    if (page === 'schedule') return <Calendar api={api} group={group} today={day} />;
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
    if (page === 'grades')
      return (
        <section className="surface">
          {graded?.length === 0 ? <p>Оценок пока нет</p> : <Tasks items={graded} open={open} />}
        </section>
      );
    if (page === 'tasks')
      return (
        <section className="surface">
          <Tasks items={tasks} open={open} />
        </section>
      );
    if (page === 'courses') {
      if (course)
        return (
          <>
            <button onClick={() => selectCourse(undefined)}>← Все курсы</button>
            <CoursePanel api={api} course={course} owner={owner} tasks={tasks} open={open} />
          </>
        );
      if (!courses) return <p>Загрузка курсов…</p>;
      return courses.length ? (
        courses.map((c) => (
          <button key={c.id} className="surface live-course" onClick={() => selectCourse(c.id)}>
            <BookOpen />
            {c.name} {c.termCode}
          </button>
        ))
      ) : (
        <p>Курсов нет</p>
      );
    }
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
            <div className="live-mobile-account">
              <button onClick={() => navigate('profile')}>
                <UserRound size={20} /> {name}
              </button>
              {chat}
            </div>
            <div className="student-home__greeting">
              <h1>Привет, {user.firstName}!</h1>
              <p>
                {dayLabel(day)} · {group}
              </p>
            </div>
            <Today session={active} items={today} time={time} attend={() => navigate('attendance')} />
            <button onClick={() => navigate('schedule')}>Открыть расписание →</button>
          </section>
          <section className="student-home__section">
            <h2>Объявления</h2>
            <Notices api={api} courses={[]} university />
          </section>
        </section>
        <aside className="student-home__study-column">
          <section className="student-home__section">
            <div className="student-home__section-heading">
              <h2>Ближайшие задания</h2>
              <button onClick={() => navigate('tasks')}>Все задания →</button>
            </div>
            <Tasks items={upcoming} open={open} />
          </section>
          {!teacher && !!graded?.length && (
            <section className="student-home__section">
              <div className="student-home__section-heading">
                <h2>Оценки за работы</h2>
                <button onClick={() => navigate('grades')}>Все →</button>
              </div>
              <Tasks items={graded.slice(0, 2)} open={open} />
            </section>
          )}
          <section className="student-home__section live-actions">
            {chat}
            <button onClick={() => navigate('attendance')}>Посещаемость →</button>
          </section>
        </aside>
      </div>
    );
  }
  return (
    <div className="student-home live-workspace">
      <NavigationSidebar
        role={teacher ? 'Teacher' : 'Student'}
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
          {chat}
          <button onClick={() => navigate('profile')}>
            {name} · {group}
          </button>
        </header>
        <div className="student-home__content live-stack">
          {(page !== 'home' || taskId) && <h1 className="live-mobile-title">{title}</h1>}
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
            className={page === item.id ? 'is-selected' : ''}
            onClick={() => navigate(item.id)}
          >
            {item.icon}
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
