import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  FileText,
  LayoutDashboard,
  RefreshCw,
  UserRound,
  Users,
} from 'lucide-react';
import {
  useLearningApi,
  useCourses,
  useTasks,
  useData,
  coursesPath,
  type Member,
  type Assignment,
} from '../model/learning';
import { AssignmentPanel, CoursePanel, Editor, Notices, Tasks } from './Learning';
import { Attendance } from './Attendance';
import { ApiError } from '../../../shared/api';
import { getCurrentUser, getMyGroups, type CurrentUser, type GroupMembership } from '../../../entities/user';
import {
  formatDateKey,
  getScheduleForWeek,
  getTodaySchedule,
  type ScheduleItem,
} from '../../../entities/schedule';
import { BotAuthGate, useBotAuth } from '../../../features/bot-auth';
import { selectStudyGroup } from '../../../features/select-study-group';
import SchedulePage from '../../../widgets/schedule-panel';
import ProfilePage from '../../../widgets/profile-panel';
import { PageHeader } from '../../../shared/ui';

type Role = 'Студент' | 'Преподаватель' | 'Староста' | 'Администратор';
type Page =
  | 'home'
  | 'schedule'
  | 'courses'
  | 'course'
  | 'assignment'
  | 'review'
  | 'attendance'
  | 'announcements'
  | 'group'
  | 'profile';
function displayRole(role?: string): Role {
  if (role === 'teacher') return 'Преподаватель';
  if (role === 'leader') return 'Староста';
  if (role === 'admin') return 'Администратор';
  return 'Студент';
}

const studentNav: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'home', label: 'Сегодня', icon: LayoutDashboard },
  { id: 'schedule', label: 'Расписание', icon: CalendarDays },
  { id: 'courses', label: 'Курсы', icon: BookOpen },
  { id: 'attendance', label: 'Посещаемость', icon: ClipboardCheck },
  { id: 'profile', label: 'Профиль', icon: UserRound },
];
const teacherNav: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'home', label: 'Сегодня', icon: LayoutDashboard },
  { id: 'courses', label: 'Курсы', icon: BookOpen },
  { id: 'review', label: 'Проверка', icon: FileText },
  { id: 'attendance', label: 'Посещаемость', icon: ClipboardCheck },
  { id: 'profile', label: 'Профиль', icon: UserRound },
];
export default function WorkspacePage() {
  const {
    launch,
    sessionToken,
    status: authStatus,
    error: authError,
    claimBusy,
    submitClaim,
    invalidateSession,
  } = useBotAuth();
  const [page, setPage] = useState<Page>('home');
  const [role, setRole] = useState<Role>('Студент');
  const [group, setGroup] = useState('');
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [userGroups, setUserGroups] = useState<GroupMembership[]>([]);
  const [profileStatus, setProfileStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [profileError, setProfileError] = useState('');
  const [groupBusy, setGroupBusy] = useState(false);
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([]);
  const [todayScheduleItems, setTodayScheduleItems] = useState<ScheduleItem[]>([]);
  const [todayScheduleStatus, setTodayScheduleStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>(
    'idle',
  );
  const [scheduleStatus, setScheduleStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [scheduleError, setScheduleError] = useState('');
  const [scheduleRetry, setScheduleRetry] = useState(0);
  const [day, setDay] = useState((new Date().getDay() + 6) % 7);
  const [week, setWeek] = useState(0);

  const [courseId, setCourseId] = useState<number>();
  const [taskId, setTaskId] = useState<number>();
  const [toast, setToast] = useState('');
  const api = useLearningApi(sessionToken, invalidateSession);
  const courses = useCourses(api, group);
  const tasks = useTasks(api, courses);
  const course = courses?.find((c) => c.id === courseId);
  const task = tasks?.find((t) => t.id === taskId);
  const teacher = role === 'Преподаватель';
  const admin = !!user?.roles.includes('admin');
  const owner = teacher && course?.teacherUserId === user?.id;
  const membership = userGroups.find((m) => m.code === group);
  const membersPath =
    membership && (teacher || admin || membership.role === 'leader')
      ? '/groups/v1/' + membership.id + '/members'
      : '';
  const members = useData(api, membersPath, () => api.get<Member[]>(membersPath));
  const open = (a: Assignment) => {
    setCourseId(a.courseId);
    setTaskId(a.id);
    navigate('assignment');
  };
  const reviewTasks = tasks?.filter((a) =>
    courses?.some((c) => c.id === a.courseId && c.teacherUserId === user?.id),
  );
  useEffect(() => {
    if (authStatus !== 'ready' || !group) {
      setTodayScheduleItems([]);
      setTodayScheduleStatus('idle');
      return undefined;
    }
    let active = true;
    setTodayScheduleStatus('loading');
    getTodaySchedule(group)
      .then((items) => {
        if (!active) return;
        setTodayScheduleItems(items);
        setTodayScheduleStatus('ready');
      })
      .catch(() => {
        if (!active) return;
        setTodayScheduleItems([]);
        setTodayScheduleStatus('error');
      });
    return () => {
      active = false;
    };
  }, [authStatus, group]);

  useEffect(() => {
    if (authStatus !== 'ready' || !sessionToken) return undefined;
    let active = true;
    setProfileStatus('loading');
    Promise.all([getCurrentUser(sessionToken), getMyGroups(sessionToken)])
      .then(([currentUser, groups]) => {
        if (!active) return;
        setUser(currentUser);
        setUserGroups(groups);
        const selectedGroup =
          groups.find((item) => item.id === currentUser.selectedGroupId) ||
          (currentUser.selectedGroup
            ? groups.find((item) => item.id === currentUser.selectedGroup?.id)
            : undefined);
        setGroup(selectedGroup?.code || '');
        setRole(displayRole(selectedGroup?.role || currentUser.roles[0]));
        setProfileStatus('ready');
        setProfileError('');
      })
      .catch((error: Error) => {
        if (!active) return;
        setProfileStatus('error');
        setProfileError(error.message);
        if (error instanceof ApiError && error.status === 401) {
          invalidateSession('Сессия истекла. Откройте приложение через бота и войдите снова.');
        }
      });
    return () => {
      active = false;
    };
  }, [authStatus, invalidateSession, sessionToken]);

  useEffect(() => {
    if (authStatus !== 'ready' || !group) {
      setScheduleItems([]);
      setScheduleStatus('idle');
      return undefined;
    }
    let active = true;
    setScheduleStatus('loading');
    setScheduleError('');
    getScheduleForWeek(group, week)
      .then((items) => {
        if (!active) return;
        setScheduleItems(items);
        setScheduleStatus('ready');
      })
      .catch((error: Error) => {
        if (!active) return;
        setScheduleItems([]);
        setScheduleError(error.message);
        setScheduleStatus('error');
      });
    return () => {
      active = false;
    };
  }, [authStatus, group, scheduleRetry, week]);

  const selectUserGroup = async (groupId: number | null) => {
    if (!sessionToken || groupBusy) return;
    setGroupBusy(true);
    try {
      const selected = await selectStudyGroup(sessionToken, groupId);
      setUser((current) =>
        current ? { ...current, selectedGroupId: selected?.id || null, selectedGroup: selected } : current,
      );
      setPage('home');
      setCourseId(undefined);
      setTaskId(undefined);
      api.retry();
      setGroup(selected?.code || '');
      const membership = userGroups.find((item) => item.id === selected?.id);
      setRole(displayRole(membership?.role || user?.roles[0]));
    } catch (error) {
      flash((error as Error).message);
    } finally {
      setGroupBusy(false);
    }
  };

  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };
  const navigate = (next: Page) => {
    setPage(next);
    setToast('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const nav = teacher ? teacherNav : studentNav;
  const todayLabel = new Date().toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const todaysLesson = todayScheduleItems
    .filter((item) => item.date === formatDateKey(new Date()))
    .sort((left, right) => left.startsAt.localeCompare(right.startsAt))[0];
  if (authStatus !== 'ready') {
    return (
      <BotAuthGate
        launch={launch}
        status={authStatus}
        error={authError}
        busy={claimBusy}
        onClaim={submitClaim}
      />
    );
  }

  const navButton = (item: (typeof nav)[number]) => (
    <button
      key={item.id}
      className={page === item.id || (item.id === 'courses' && page === 'course') ? 'active' : ''}
      aria-current={page === item.id ? 'page' : undefined}
      onClick={() => navigate(item.id)}
    >
      <item.icon size={20} />
      <span>{item.label}</span>
    </button>
  );

  return (
    <div className="app-shell">
      <aside className="side-rail">
        <button className="brand" onClick={() => navigate('home')}>
          <span className="brand-mark">U</span>
          <span>UniFlow</span>
        </button>
        <div className="rail-caption">УЧЕБНОЕ ПРОСТРАНСТВО</div>
        <nav className="rail-nav" aria-label="Основная навигация">
          {nav.map(navButton)}
        </nav>
        <button className="rail-group" onClick={() => navigate('group')}>
          <Users size={17} />
          <span>
            <b>{group || 'Выбрать группу'}</b>
            <small>Учебная группа</small>
          </span>
          <ChevronRight size={16} />
        </button>
        <button className="rail-profile" onClick={() => navigate('profile')}>
          <span className="avatar">{user ? `${user.firstName[0] || ''}${user.lastName[0] || ''}` : 'U'}</span>
          <span>
            <b>{user ? `${user.firstName} ${user.lastName}` : 'Профиль'}</b>
            <small>{role}</small>
          </span>
          <ChevronRight size={16} />
        </button>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-brand" onClick={() => navigate('home')}>
            <span className="brand-mark">U</span>
            <strong>UniFlow</strong>
          </button>
          <div className="topbar-group">
            <span className="group-desktop">{group || 'Группа не выбрана'}</span>
            <button className="icon-button" aria-label="Профиль" onClick={() => navigate('profile')}>
              <UserRound size={20} />
            </button>
          </div>
        </header>
        <div className="content-wrap">
          {api.error && (
            <section role="alert" className="auth-error">
              {api.error}
              <button className="secondary-button" onClick={api.retry}>
                Обновить данные
              </button>
            </section>
          )}
          {api.busy && <p role="status">Выполняется запрос…</p>}
          {api.message && (
            <p role="status" className="saved-grade">
              {api.message}
            </p>
          )}
          {profileStatus === 'loading' ? (
            <p>Загрузка профиля…</p>
          ) : profileStatus === 'error' ? (
            <section className="state-panel">
              {profileError}
              <button className="primary" onClick={() => location.reload()}>
                Повторить
              </button>
            </section>
          ) : page === 'profile' ? (
            <ProfilePage
              status={profileStatus}
              error={profileError}
              user={user}
              group={group}
              groups={userGroups}
              groupBusy={groupBusy}
              role={role}
              onSelectGroup={selectUserGroup}
              onOpenGroup={() => navigate('group')}
              onOpenAnnouncements={() => navigate('announcements')}
            />
          ) : page === 'announcements' ? (
            <>
              <PageHeader title="Объявления" />
              <Notices api={api} courses={courses ?? []} university canPublish={admin} />
            </>
          ) : !group ? (
            <section className="empty-panel">
              <h2>Выберите подтверждённую группу</h2>
              <button className="primary" onClick={() => navigate('profile')}>
                Открыть профиль
              </button>
            </section>
          ) : (
            <div key={group}>
              {page === 'home' && (
                <>
                  <PageHeader
                    title={'Здравствуйте, ' + user?.firstName}
                    subtitle={todayLabel + ' · ' + group}
                  />
                  <section className="next-class surface">
                    <div className="next-class-top">
                      <span className="subtle-label">РАСПИСАНИЕ НА СЕГОДНЯ</span>
                      <button className="text-button" onClick={() => navigate('schedule')}>
                        Всё расписание <ArrowRight size={15} />
                      </button>
                    </div>
                    {todayScheduleStatus === 'loading' ? (
                      <section className="loading-stack" aria-label="Загрузка расписания">
                        <div />
                        <div />
                      </section>
                    ) : todayScheduleStatus === 'error' ? (
                      <div className="schedule-empty">
                        <RefreshCw size={21} />
                        <p>Не удалось загрузить расписание</p>
                      </div>
                    ) : todaysLesson ? (
                      <>
                        <div className="next-class-main">
                          <div className="large-time">
                            <strong>{todaysLesson.startsAt.slice(0, 5)}</strong>
                            <span>до {todaysLesson.endsAt.slice(0, 5)}</span>
                          </div>
                          <div className="next-class-info">
                            <h2>{todaysLesson.subject}</h2>
                            <p>{todaysLesson.teacher || 'Занятие'}</p>
                            <div className="room-line">
                              <span>
                                <span className="pin-dot" />
                                {todaysLesson.room || 'Аудитория не указана'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="class-footer">
                          <span>
                            <Clock3 size={15} /> Данные из расписания группы
                          </span>
                          <button className="primary" onClick={() => navigate('attendance')}>
                            Посещаемость <ChevronRight size={16} />
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="schedule-empty">
                        <CalendarDays size={21} />
                        <p>На сегодня занятий нет</p>
                      </div>
                    )}
                  </section>

                  <div className="section-title">
                    <h2>Ближайшие задания</h2>
                    <button className="text-button" onClick={() => navigate('courses')}>
                      Курсы
                    </button>
                  </div>
                  <section className="surface">
                    <Tasks
                      items={tasks?.filter((a) => Date.parse(a.dueAt) > Date.now()).slice(0, 4)}
                      open={open}
                    />
                  </section>
                  <div className="section-title">
                    <h2>Объявления</h2>
                    <button className="text-button" onClick={() => navigate('announcements')}>
                      Все объявления
                    </button>
                  </div>
                  <Notices api={api} courses={courses ?? []} university />
                </>
              )}
              {page === 'schedule' && (
                <>
                  <SchedulePage
                    group={group}
                    status={scheduleStatus}
                    error={scheduleError}
                    week={week}
                    day={day}
                    items={scheduleItems}
                    onWeekChange={setWeek}
                    onDayChange={setDay}
                    onRetry={() => setScheduleRetry((value) => value + 1)}
                    onChooseGroup={() => navigate('profile')}
                  />
                </>
              )}

              {page === 'courses' && (
                <>
                  <PageHeader title="Курсы" subtitle={group} />
                  {!courses ? (
                    <p>Загрузка…</p>
                  ) : courses.length === 0 ? (
                    <div className="inline-empty">У группы пока нет курсов</div>
                  ) : (
                    courses.map((c) => (
                      <button
                        key={c.id}
                        className="surface course-card"
                        onClick={() => {
                          setCourseId(c.id);
                          navigate('course');
                        }}
                      >
                        <span className="course-icon blue">
                          <BookOpen />
                        </span>
                        <span className="course-card-copy">
                          <strong>{c.name}</strong>
                          <small>
                            {c.termCode} {c.teacherUserId === user?.id ? '· Мой курс' : ''}
                          </small>
                        </span>
                        <ChevronRight />
                      </button>
                    ))
                  )}
                  {teacher && (
                    <Editor
                      api={api}
                      title="Создать курс"
                      submit={(data) =>
                        api.save(coursesPath, {
                          groupCode: group,
                          name: data.get('name'),
                          termCode: data.get('term') || undefined,
                        })
                      }
                    >
                      <label>
                        Название курса
                        <input name="name" required maxLength={255} />
                      </label>
                      <label>
                        Семестр
                        <input name="term" maxLength={32} />
                      </label>
                    </Editor>
                  )}
                </>
              )}
              {page === 'course' && course && (
                <>
                  <PageHeader
                    title={course.name}
                    subtitle={group}
                    back="courses"
                    onBack={() => navigate('courses')}
                  />
                  <CoursePanel
                    key={course.id}
                    api={api}
                    course={course}
                    owner={owner}
                    tasks={tasks}
                    open={open}
                  />
                </>
              )}
              {page === 'assignment' && task && course && (
                <>
                  <PageHeader
                    title={task.title}
                    subtitle={course.name}
                    back="course"
                    onBack={() => navigate('course')}
                  />
                  <AssignmentPanel
                    key={task.id}
                    api={api}
                    task={task}
                    owner={owner}
                    student={!teacher}
                    members={members ?? []}
                  />
                </>
              )}
              {page === 'review' && teacher && (
                <>
                  <PageHeader title="Проверка работ" subtitle="Выберите задание вашего курса" />
                  <section className="surface">
                    <Tasks items={reviewTasks} open={open} />
                  </section>
                </>
              )}
              {page === 'attendance' && user && (
                <>
                  <PageHeader title="Посещаемость" subtitle={group} />
                  {todayScheduleStatus === 'error' && <p>Не удалось загрузить расписание</p>}
                  <Attendance
                    api={api}
                    teacher={teacher}
                    lessons={todayScheduleItems}
                    group={group}
                    userId={user.id}
                    members={members ?? []}
                  />
                </>
              )}
              {page === 'group' && (
                <>
                  <PageHeader
                    title={group}
                    subtitle={membership?.name}
                    back="profile"
                    onBack={() => navigate('profile')}
                  />
                  {!membersPath ? (
                    <p>Состав доступен старосте, преподавателю и администратору</p>
                  ) : (
                    <section className="surface members-list">
                      {members?.map((m) => (
                        <div className="member-row" key={m.userId}>
                          <span>
                            <strong>
                              {m.lastName} {m.firstName}
                            </strong>
                            <small>
                              {displayRole(m.role)} · №{m.userId}
                            </small>
                          </span>
                          {m.userId !== user?.id &&
                            (admin || m.role === 'student' || (teacher && m.role === 'leader')) && (
                              <button
                                className="text-button"
                                disabled={api.busy}
                                onClick={() => {
                                  if (confirm('Исключить ' + m.lastName + ' из группы?'))
                                    void api.save(membersPath + '/' + m.userId, undefined, 'DELETE');
                                }}
                              >
                                Исключить
                              </button>
                            )}
                        </div>
                      ))}
                      <Editor
                        api={api}
                        title="Добавить участника"
                        submit={(d) =>
                          api.save(membersPath, { userId: Number(d.get('id')), role: d.get('role') })
                        }
                      >
                        <label>
                          ID пользователя
                          <input name="id" type="number" min="1" required />
                        </label>
                        <label>
                          Роль
                          <select name="role">
                            <option value="student">Студент</option>
                            {(teacher || admin) && <option value="leader">Староста</option>}
                            {admin && <option value="teacher">Преподаватель</option>}
                          </select>
                        </label>
                      </Editor>
                    </section>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </main>
      <nav className="mobile-nav" aria-label="Основная навигация">
        {nav.map((item) => (
          <button
            key={item.id}
            className={page === item.id || (item.id === 'courses' && page === 'course') ? 'active' : ''}
            aria-current={page === item.id ? 'page' : undefined}
            onClick={() => navigate(item.id)}
          >
            <item.icon size={19} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}
