import { useEffect, useState } from 'react';
import {
  ArrowDownToLine, ArrowRight, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronRight, ClipboardCheck, Clock3,
  FileText, LayoutDashboard, LockKeyhole, Megaphone,
  MoreHorizontal, Plus, QrCode, RefreshCw, Search,
  Upload, UserRound, Users,
} from 'lucide-react';
import { announcements, assignments, courses, materials, members, submissions, type Assignment } from '../model/demo-data';
import { ApiError } from '../../../shared/api';
import { getCurrentUser, getMyGroups, type CurrentUser, type GroupMembership } from '../../../entities/user';
import { formatDateKey, getScheduleForWeek, getTodaySchedule, type ScheduleItem } from '../../../entities/schedule';
import { BotAuthGate, useBotAuth } from '../../../features/bot-auth';
import { selectStudyGroup } from '../../../features/select-study-group';
import SchedulePage from '../../../widgets/schedule-panel';
import ProfilePage from '../../../widgets/profile-panel';
import { PageHeader } from '../../../shared/ui';

type Role = 'Студент' | 'Преподаватель' | 'Староста' | 'Администратор';
type Page = 'home' | 'schedule' | 'courses' | 'course' | 'assignment' | 'review' | 'attendance' | 'announcements' | 'group' | 'profile';
type DemoState = 'normal' | 'loading' | 'offline' | 'no-schedule';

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
  const { launch, sessionToken, status: authStatus, error: authError, claimBusy, submitClaim, invalidateSession } = useBotAuth();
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
  const [todayScheduleStatus, setTodayScheduleStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [scheduleStatus, setScheduleStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [scheduleError, setScheduleError] = useState('');
  const [scheduleRetry, setScheduleRetry] = useState(0);
  const [courseList, setCourseList] = useState(courses);
  const [assignmentList, setAssignmentList] = useState(assignments);
  const [announcementList, setAnnouncementList] = useState(announcements);
  const [day, setDay] = useState((new Date().getDay() + 6) % 7);
  const [week, setWeek] = useState(0);
  const [courseId, setCourseId] = useState(courses[0].id);
  const [assignmentId, setAssignmentId] = useState(assignments[0].id);
  const [courseTab, setCourseTab] = useState<'Задания' | 'Материалы' | 'Объявления'>('Задания');
  const [statusFilter, setStatusFilter] = useState<'Все' | Assignment['status']>('Все');
  const [submitted, setSubmitted] = useState<Record<string, string>>({ a3: 'Нормализация таблиц.docx', a4: 'vocabulary.docx' });
  const [sent, setSent] = useState<Record<string, boolean>>({ a3: true, a4: true });
  const [grades, setGrades] = useState<Record<string, string>>({ a4: '92 / 100' });
  const [reviewGrades, setReviewGrades] = useState<Record<string, string>>({});
  const [fileError, setFileError] = useState('');
  const [attendanceOpen, setAttendanceOpen] = useState(true);
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const [markedMembers, setMarkedMembers] = useState<string[]>(['Мария Иванова', 'Дмитрий Петров']);
  const [demoState, setDemoState] = useState<DemoState>('normal');
  const [toast, setToast] = useState('');
  const [announcementTab, setAnnouncementTab] = useState<'Все' | 'Курсы' | 'ВятГУ'>('Все');
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newAssignmentDue, setNewAssignmentDue] = useState('');
  const [newAnnouncementTitle, setNewAnnouncementTitle] = useState('');
  const [newAnnouncementText, setNewAnnouncementText] = useState('');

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
    return () => { active = false; };
  }, [authStatus, group]);

  useEffect(() => {
    if (authStatus !== 'ready' || !sessionToken) return undefined;
    let active = true;
    setProfileStatus('loading');
    Promise.all([
      getCurrentUser(sessionToken),
      getMyGroups(sessionToken),
    ]).then(([currentUser, groups]) => {
      if (!active) return;
      setUser(currentUser);
      setUserGroups(groups);
      const selectedGroup = groups.find((item) => item.id === currentUser.selectedGroupId)
        || (currentUser.selectedGroup ? groups.find((item) => item.id === currentUser.selectedGroup?.id) : undefined);
      setGroup(selectedGroup?.code || '');
      setRole(displayRole(selectedGroup?.role || currentUser.roles[0]));
      setProfileStatus('ready');
      setProfileError('');
    }).catch((error: Error) => {
      if (!active) return;
      setProfileStatus('error');
      setProfileError(error.message);
      if (error instanceof ApiError && error.status === 401) {
        invalidateSession('Сессия истекла. Откройте приложение через бота и войдите снова.');
      }
    });
    return () => { active = false; };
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
    return () => { active = false; };
  }, [authStatus, group, scheduleRetry, week]);

  const selectUserGroup = async (groupId: number | null) => {
    if (!sessionToken || groupBusy) return;
    setGroupBusy(true);
    try {
      const selected = await selectStudyGroup(sessionToken, groupId);
      setUser((current) => current ? { ...current, selectedGroupId: selected?.id || null, selectedGroup: selected } : current);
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
  const openAssignment = (id: string) => { setAssignmentId(id); setFileError(''); navigate('assignment'); };
  const currentCourse = courseList.find((course) => course.id === courseId) || courseList[0];
  const currentAssignment = assignmentList.find((assignment) => assignment.id === assignmentId) || assignmentList[0];
  const isTeacher = role === 'Преподаватель';
  const canManageGroup = role === 'Преподаватель' || role === 'Староста' || role === 'Администратор';
  const nav = isTeacher ? teacherNav : studentNav;
  const todayLabel = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  const todaysLesson = todayScheduleItems
    .filter((item) => item.date === formatDateKey(new Date()))
    .sort((left, right) => left.startsAt.localeCompare(right.startsAt))[0];
  const getAssignmentStatus = (assignment: Assignment) => grades[assignment.id] ? 'Проверено' : sent[assignment.id] ? 'На проверке' : submitted[assignment.id] ? 'Сдано' : assignment.status;
  const shownAssignments = assignmentList.filter((assignment) => assignment.course === currentCourse.title && (statusFilter === 'Все' || getAssignmentStatus(assignment) === statusFilter));
  const upcomingAssignments = assignmentList.filter((item) => !submitted[item.id] && getAssignmentStatus(item) === 'Предстоит').slice(0, 2);

  if (authStatus !== 'ready') {
    return <BotAuthGate launch={launch} status={authStatus} error={authError} busy={claimBusy} onClaim={submitClaim} />;
  }

  const navButton = (item: typeof nav[number]) => <button key={item.id} className={page === item.id || (item.id === 'courses' && page === 'course') ? 'active' : ''} aria-current={page === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}><item.icon size={20}/><span>{item.label}</span>{item.id === 'review' && <b className="nav-count">2</b>}</button>;

  const statusPill = (status: string, small = false) => {
    const cls = status === 'Проверено' ? 'success' : status === 'На проверке' ? 'reviewing' : status === 'Сдано' ? 'submitted' : 'upcoming';
    return <span className={`status-pill ${cls}${small ? ' small-pill' : ''}`}><i/>{status}</span>;
  };

  const assignmentRow = (assignment: Assignment) => {
    const localStatus = getAssignmentStatus(assignment);
    return <button className="assignment-row" key={assignment.id} onClick={() => openAssignment(assignment.id)}>
      <span className="file-mark"><FileText size={18}/></span><span className="assignment-copy"><strong>{assignment.title}</strong><small>{assignment.course} · {assignment.due}</small>{statusPill(localStatus, true)}</span><ChevronRight size={18}/>
    </button>;
  };

  return <div className="app-shell">
    <aside className="side-rail">
      <button className="brand" onClick={() => navigate('home')}><span className="brand-mark">U</span><span>UniFlow</span></button>
      <div className="rail-caption">УЧЕБНОЕ ПРОСТРАНСТВО</div>
      <nav className="rail-nav" aria-label="Основная навигация">{navButton(nav[0])}{navButton(nav[1])}{navButton(nav[2])}{isTeacher && navButton(teacherNav[2])}{!isTeacher && navButton(studentNav[3])}{navButton(nav[nav.length - 1])}</nav>
      <button className="rail-group" onClick={() => navigate('group')}><Users size={17}/><span><b>{group || 'Выбрать группу'}</b><small>Учебная группа</small></span><ChevronRight size={16}/></button>
      <button className="rail-profile" onClick={() => navigate('profile')}><span className="avatar">{user ? `${user.firstName[0] || ''}${user.lastName[0] || ''}` : 'U'}</span><span><b>{user ? `${user.firstName} ${user.lastName}` : 'Профиль'}</b><small>{role}</small></span><ChevronRight size={16}/></button>
    </aside>

    <main className="main-area">
      <header className="topbar"><button className="mobile-brand" onClick={() => navigate('home')}><span className="brand-mark">U</span><strong>UniFlow</strong></button><div className="topbar-group"><span className="group-desktop">{group || 'Группа не выбрана'}</span><button className="icon-button" aria-label="Профиль" onClick={() => navigate('profile')}><UserRound size={20}/></button></div></header>
      <div className="content-wrap">
        <div className="demo-note"><span className="demo-point"/><span>Профиль и расписание подключены к Backend. Остальные разделы пока демонстрационные.</span>{sessionToken && <span className="session-state">Сессия активна</span>}</div>

        {page === 'home' && <>
          {isTeacher ? <>
            <PageHeader title="Рабочий день" subtitle={`${todayLabel} · ${group}`} />
            <section className="teacher-next surface">
              <div><span className="subtle-label">БЛИЖАЙШАЯ ПАРА</span><h2>Базы данных</h2><p>Практика · 10:40–12:10 · Ауд. 204</p></div>
              <div className="teacher-next-actions"><button className="secondary-button" onClick={() => navigate('schedule')}><CalendarDays size={16}/> Расписание</button><button className="secondary-button" onClick={() => navigate('attendance')}><QrCode size={17}/> Посещаемость</button></div>
            </section>
            <div className="section-title"><h2>Требуют проверки</h2><button className="text-button" onClick={() => navigate('review')}>Все работы <ArrowRight size={15}/></button></div>
            <section className="surface compact-list">{submissions.filter((item) => item.status === 'На проверке').slice(0, 2).map((item) => <button className="review-preview" key={item.name} onClick={() => navigate('review')}><span className="avatar pale">{item.name.split(' ').map((part) => part[0]).join('')}</span><span><strong>{item.name}</strong><small>{item.work} · {item.time}</small></span>{statusPill('На проверке', true)}</button>)}</section>
            <div className="teacher-actions"><button className="action-tile" onClick={() => navigate('review')}><FileText size={19}/><span><b>Сдачи студентов</b><small>2 работы ждут проверки</small></span><ChevronRight size={17}/></button><button className="action-tile" onClick={() => navigate('attendance')}><ClipboardCheck size={19}/><span><b>Отметка посещаемости</b><small>{attendanceOpen ? 'Открыта для пары' : 'Сессия закрыта'}</small></span><ChevronRight size={17}/></button></div>
          </> : <>
            <PageHeader title={`Доброе утро, ${user?.firstName || 'студент'}`} subtitle={group ? `${group} · ${todayLabel}` : 'Выберите группу, чтобы увидеть расписание'} />
        {!group ? <section className="empty-panel"><div className="empty-icon"><Users size={22}/></div><h2>Сначала выберите учебную группу</h2><p>Расписание, курсы и учебные дела привязаны к вашей группе.</p><button className="primary" onClick={() => navigate('profile')}>Выбрать группу</button></section> : demoState === 'loading' ? <section className="loading-stack" aria-label="Загрузка учебных данных"><div/><div/><div/></section> : demoState === 'offline' ? <section className="state-panel"><div className="state-icon error-icon"><RefreshCw size={20}/></div><h2>Не удалось загрузить учебные данные</h2><p>Проверьте подключение и повторите попытку.</p><button className="secondary-button" onClick={() => setDemoState('normal')}><RefreshCw size={16}/> Повторить</button></section> : <>
              <section className="next-class surface">
                <div className="next-class-top"><span className="subtle-label">РАСПИСАНИЕ НА СЕГОДНЯ</span><button className="text-button" onClick={() => navigate('schedule')}>Всё расписание <ArrowRight size={15}/></button></div>
                {todayScheduleStatus === 'loading' ? <section className="loading-stack" aria-label="Загрузка расписания"><div/><div/></section> : todayScheduleStatus === 'error' ? <div className="schedule-empty"><RefreshCw size={21}/><p>Не удалось загрузить расписание</p></div> : todaysLesson ? <><div className="next-class-main"><div className="large-time"><strong>{todaysLesson.startsAt.slice(0, 5)}</strong><span>до {todaysLesson.endsAt.slice(0, 5)}</span></div><div className="next-class-info"><h2>{todaysLesson.subject}</h2><p>{todaysLesson.teacher || 'Занятие'}</p><div className="room-line"><span><span className="pin-dot"/>{todaysLesson.room || 'Аудитория не указана'}</span></div></div></div><div className="class-footer"><span><Clock3 size={15}/> Данные из расписания группы</span><button className="primary" onClick={() => navigate('attendance')}>Посещаемость <ChevronRight size={16}/></button></div></> : <div className="schedule-empty"><CalendarDays size={21}/><p>На сегодня занятий нет</p></div>}
              </section>
              <div className="home-columns">
                <section className="section-block"><div className="section-title"><h2>Ближайшие дела</h2><button className="text-button" onClick={() => navigate('courses')}>Все задания <ArrowRight size={15}/></button></div>
                  <div className="deadline-list">{upcomingAssignments.length ? upcomingAssignments.map((item, index) => <button className="deadline-row" key={item.id} onClick={() => openAssignment(item.id)}><span className={`deadline-date ${index === 0 ? 'today' : ''}`}><b>{index === 0 ? '23' : '25'}</b><small>ДЕК</small></span><span className="deadline-copy"><strong>{item.title}</strong><small>{item.course}</small><span><Clock3 size={13}/>{item.due}</span></span><ChevronRight size={17}/></button>) : <p className="deadline-empty">Ближайших сроков нет</p>}</div>
                </section>
                <section className="section-block course-glance"><div className="section-title"><h2>Мои курсы</h2><button className="text-button" onClick={() => navigate('courses')}>Все <ArrowRight size={15}/></button></div>{courseList.slice(0, 2).map((course) => <button className="course-glance-row" key={course.id} onClick={() => { setCourseId(course.id); navigate('course'); }}><span className={`course-icon ${course.color}`}>{course.initials}</span><span><strong>{course.title}</strong><small>{course.teacher}</small></span><ChevronRight size={17}/></button>)}</section>
              </div>
              <button className="announcement-strip" onClick={() => navigate('announcements')}><span className="announce-icon"><Megaphone size={18}/></span><span><b>Объявления</b><small>Изменение аудитории пары · сегодня</small></span><ChevronRight size={17}/></button>
            </>}
          </>}
        </>}

        {page === 'schedule' && <>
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
        </>}

        {page === 'courses' && <>
          <PageHeader title={isTeacher ? 'Курсы' : 'Мои курсы'} subtitle={group} />
          <div className="course-list">{courseList.map((course) => <button className="course-card surface" key={course.id} onClick={() => { setCourseId(course.id); setCourseTab('Задания'); navigate('course'); }}><span className={`course-icon ${course.color}`}>{course.initials}</span><span className="course-card-copy"><strong>{course.title}</strong><small>{course.teacher}</small><em>{course.progress}</em></span><ChevronRight size={18}/></button>)}</div>
          {isTeacher && <>{showCourseForm && <form className="inline-create" onSubmit={(event) => { event.preventDefault(); const title = newCourseTitle.trim(); if (!title) return; const created = { id: `course-${Date.now()}`, title, teacher: 'Алексей Климов', room: 'Ауд. не указана', color: 'blue', initials: title.slice(0, 2).toLocaleUpperCase('ru-RU'), progress: 'Курс создан' }; setCourseList((list) => [...list, created]); setNewCourseTitle(''); setShowCourseForm(false); flash('Курс добавлен в демонстрационный прототип'); }}><label>Название курса<input value={newCourseTitle} onChange={(event) => setNewCourseTitle(event.target.value)} placeholder="Например, Основы программирования" required/></label><button className="primary" type="submit">Создать курс</button></form>}<button className="outline-action" onClick={() => setShowCourseForm((value) => !value)}><Plus size={17}/> {showCourseForm ? 'Скрыть форму' : 'Создать курс'}</button></>}
        </>}

        {page === 'course' && <>
          <PageHeader title={currentCourse.title} subtitle={`${currentCourse.teacher} · ${group}`} back="courses" onBack={(value) => navigate(value as Page)} />
          <div className="course-meta"><span className={`course-icon ${currentCourse.color}`}>{currentCourse.initials}</span><div><strong>{currentCourse.room}</strong><small>Учебная группа {group}</small></div><button className="more-button" aria-label="Состав группы" onClick={() => navigate('group')}><Users size={18}/></button></div>
          <section className="surface course-content">
            <div className="tab-bar" role="tablist" aria-label="Разделы курса">{(['Задания', 'Материалы', 'Объявления'] as const).map((tab) => <button key={tab} role="tab" aria-selected={courseTab === tab} className={courseTab === tab ? 'chosen' : ''} onClick={() => setCourseTab(tab)}>{tab}</button>)}</div>
            {courseTab === 'Задания' && <><div className="filter-row">{(['Все', 'Предстоит', 'Сдано', 'На проверке', 'Проверено'] as const).map((filter) => <button key={filter} className={statusFilter === filter ? 'selected' : ''} onClick={() => setStatusFilter(filter)}>{filter}</button>)}</div>{shownAssignments.length ? <div className="assignments-list">{shownAssignments.map(assignmentRow)}</div> : <div className="inline-empty">Нет заданий с таким статусом.</div>}{isTeacher && <>{showAssignmentForm && <form className="inline-create" onSubmit={(event) => { event.preventDefault(); const title = newAssignmentTitle.trim(); const due = newAssignmentDue.trim(); if (!title || !due) return; const created: Assignment = { id: `assignment-${Date.now()}`, title, course: currentCourse.title, due, status: 'Предстоит' }; setAssignmentList((list) => [created, ...list]); setNewAssignmentTitle(''); setNewAssignmentDue(''); setShowAssignmentForm(false); setStatusFilter('Все'); flash('Задание добавлено в демонстрационный прототип'); }}><label>Название задания<input value={newAssignmentTitle} onChange={(event) => setNewAssignmentTitle(event.target.value)} placeholder="Название работы" required/></label><label>Срок сдачи<input value={newAssignmentDue} onChange={(event) => setNewAssignmentDue(event.target.value)} placeholder="Например, 25 декабря, 18:00" required/></label><button className="primary" type="submit">Добавить задание</button></form>}<button className="outline-action" onClick={() => setShowAssignmentForm((value) => !value)}><Plus size={17}/> {showAssignmentForm ? 'Скрыть форму' : 'Добавить задание'}</button></>}</>}
            {courseTab === 'Материалы' && <div className="material-list">{materials.map((material) => <button key={material.title} className="material-row" onClick={() => flash(`Открытие файла «${material.title}» доступно после подключения хранилища`)}><span className="file-mark"><FileText size={18}/></span><span><strong>{material.title}</strong><small>{material.meta}</small></span><ArrowDownToLine size={17}/></button>)}</div>}
            {courseTab === 'Объявления' && <><div className="announcements-list">{announcementList.filter((item) => item.course.includes(currentCourse.title) || item.course.includes('ВятГУ')).map((item) => <article className="announcement-item" key={item.title}><div><strong>{item.title}</strong><small>{item.course} · {item.date}</small></div><p>{item.text}</p></article>)}</div>{isTeacher && <form className="inline-create" onSubmit={(event) => { event.preventDefault(); const title = newAnnouncementTitle.trim(); const text = newAnnouncementText.trim(); if (!title || !text) return; setAnnouncementList((list) => [{ title, text, course: `Объявление курса · ${currentCourse.title}`, date: 'Сегодня' }, ...list]); setNewAnnouncementTitle(''); setNewAnnouncementText(''); flash('Объявление добавлено в демонстрационный прототип'); }}><label>Новое объявление<input value={newAnnouncementTitle} onChange={(event) => setNewAnnouncementTitle(event.target.value)} placeholder="Заголовок" required/></label><label>Текст объявления<textarea value={newAnnouncementText} onChange={(event) => setNewAnnouncementText(event.target.value)} placeholder="Что нужно сообщить группе?" rows={3} required/></label><button className="primary" type="submit"><Plus size={16}/> Опубликовать в курсе</button></form>}</>}
          </section>
        </>}

        {page === 'assignment' && <>
          <PageHeader title={currentAssignment.title} subtitle={currentAssignment.course} back="course" onBack={(value) => navigate(value as Page)} />
          <section className="surface assignment-detail">
            <div className="assignment-facts"><div><span>Срок сдачи</span><strong>{currentAssignment.due}</strong></div><div><span>Статус работы</span>{statusPill(grades[currentAssignment.id] ? 'Проверено' : sent[currentAssignment.id] ? 'На проверке' : submitted[currentAssignment.id] ? 'Сдано' : currentAssignment.status)}</div></div>
            <div className="detail-section"><h2>Условие задания</h2><p>Подготовьте работу по материалам курса и отправьте файл на проверку. После отправки здесь появится статус и результат.</p></div>
            <div className="detail-section"><h2>Вариант задания</h2><label className="select-wrap"><select defaultValue={currentAssignment.variant || 'Вариант 1'} aria-label="Выбрать вариант задания">{['Вариант 1', 'Вариант 3', 'Вариант 7', 'Вариант 12'].map((variant) => <option key={variant}>{variant}</option>)}</select><ChevronDown size={17}/></label></div>
            <div className="detail-section"><h2>Работа</h2>{submitted[currentAssignment.id] ? <div className="attached-file"><FileText size={18}/><span><strong>{submitted[currentAssignment.id]}</strong><small>{grades[currentAssignment.id] ? `Оценка: ${grades[currentAssignment.id]}` : sent[currentAssignment.id] ? 'Файл отправлен · ожидает проверки' : 'Файл добавлен · готов к отправке'}</small></span>{statusPill(grades[currentAssignment.id] ? 'Проверено' : sent[currentAssignment.id] ? 'На проверке' : 'Сдано', true)}</div> : <label className="upload-zone"><input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const valid = /\.(pdf|docx)$/i.test(file.name); if (!valid) { setFileError('Поддерживаются файлы PDF и DOCX.'); return; } setFileError(''); setSubmitted((value) => ({ ...value, [currentAssignment.id]: file.name })); setSent((value) => ({ ...value, [currentAssignment.id]: false })); flash('Файл добавлен в демонстрационный прототип'); }}/><span className="upload-icon"><Upload size={19}/></span><strong>Выберите файл работы</strong><small>Формат PDF или DOCX</small><span className="browse-file">Открыть файлы</span></label>}{fileError && <p className="form-error" role="alert">{fileError}</p>}{submitted[currentAssignment.id] && !sent[currentAssignment.id] && <button className="text-button replace-file" onClick={() => setSubmitted((value) => { const next = { ...value }; delete next[currentAssignment.id]; return next; })}>Заменить файл</button>}</div>
            {!grades[currentAssignment.id] && <button className="primary wide submit-work" disabled={!submitted[currentAssignment.id] || !!sent[currentAssignment.id]} onClick={() => { setSent((value) => ({ ...value, [currentAssignment.id]: true })); flash('Работа отправлена на проверку'); }}>{sent[currentAssignment.id] ? 'Отправлено на проверку' : 'Отправить на проверку'}{!sent[currentAssignment.id] && <ArrowRight size={17}/>}</button>}
          </section>
        </>}

        {page === 'review' && <>
          <PageHeader title="Проверка работ" subtitle={`Курс «Базы данных» · ${group}`} />
          <section className="review-toolbar"><span>Ожидают проверки <b>{submissions.filter((item) => item.status === 'На проверке').length}</b></span><label><Search size={16}/><select aria-label="Фильтр по курсу"><option>Все курсы</option><option>Базы данных</option><option>Математический анализ</option></select><ChevronDown size={15}/></label></section>
          <section className="surface review-list">{submissions.length ? submissions.map((item) => { const reviewGrade = reviewGrades[item.name]; const status = reviewGrade ? 'Проверено' : item.status; return <article className="submission-card" key={`${item.name}-${item.work}`}><div className="submission-head"><span className="avatar pale">{item.name.split(' ').map((part) => part[0]).join('')}</span><div><strong>{item.name}</strong><small>{item.work} · {item.time}</small></div>{statusPill(status, true)}</div><button className="file-download" onClick={() => flash(`Открытие «${item.file}» доступно после подключения хранилища`)}><FileText size={17}/><span>{item.file}</span><ArrowDownToLine size={16}/></button>{reviewGrade && <p className="saved-grade">Оценка: <strong>{reviewGrade} / 100</strong></p>}{item.status === 'На проверке' && !reviewGrade && <form className="grade-row" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const grade = String(data.get('grade') || '').trim(); if (!grade) return; setReviewGrades((value) => ({ ...value, [item.name]: grade })); flash(`Оценка ${grade} сохранена`); }}><label><span className="sr-only">Оценка для {item.name}</span><input name="grade" type="number" min="0" max="100" placeholder="Балл" required/></label><button className="primary" type="submit">Проверено</button></form>}</article>; }) : <div className="review-empty"><span className="empty-icon"><CheckCircle2 size={21}/></span><strong>Все работы проверены</strong><small>Новые сдачи появятся здесь.</small></div>}</section>
        </>}

        {page === 'attendance' && <>
          <PageHeader title="Посещаемость" subtitle={group || 'Выберите учебную группу'} />
          <section className="surface attendance-session"><div className="attendance-heading"><span className="attendance-icon"><QrCode size={21}/></span><div><span className="subtle-label">{isTeacher ? 'СЕГОДНЯ · ПРАКТИКА' : 'БЛИЖАЙШАЯ ПАРА'}</span><h2>{isTeacher ? 'Базы данных' : 'Математический анализ'}</h2><p>{isTeacher ? '10:40 · Ауд. 204' : '09:00 · Ауд. 312'}</p></div><span className={`live-status ${attendanceOpen ? 'live' : ''}`}><i/>{attendanceOpen ? 'Открыта' : 'Закрыта'}</span></div>
            {isTeacher ? <><div className="attendance-actions"><button className={attendanceOpen ? 'secondary-button' : 'primary'} onClick={() => { setAttendanceOpen((value) => !value); flash(attendanceOpen ? 'Отметка закрыта' : 'Отметка открыта'); }}>{attendanceOpen ? 'Закрыть отметку' : 'Открыть отметку'}</button><span>{markedMembers.length} из {members.length} отметились</span></div><div className="attendance-roster">{members.map((member) => <div className="roster-row" key={member.name}><span className="avatar pale">{member.initials}</span><span><strong>{member.name}</strong><small>{member.role}</small></span><button className={markedMembers.includes(member.name) ? 'mark-button marked' : 'mark-button'} disabled={!attendanceOpen} onClick={() => setMarkedMembers((list) => list.includes(member.name) ? list.filter((name) => name !== member.name) : [...list, member.name])}>{markedMembers.includes(member.name) ? <><Check size={15}/> Есть</> : 'Отметить'}</button></div>)}</div></> : <><div className="qr-student-state">{attendanceMarked ? <><div className="success-check"><Check size={24}/></div><div><strong>Вы отмечены</strong><span>Сегодня, 09:02 · Математический анализ</span></div></> : <><div className="qr-symbol"><QrCode size={28}/></div><div><strong>{attendanceOpen ? 'Отсканируйте QR-код преподавателя' : 'Отметка пока закрыта'}</strong><span>{attendanceOpen ? 'Камера откроется после нажатия кнопки' : 'История отметок доступна ниже'}</span></div></>}</div>{!attendanceMarked && <button className="primary wide" disabled={!attendanceOpen} onClick={() => { setAttendanceMarked(true); flash('Посещение отмечено в демонстрационном прототипе'); }}><QrCode size={17}/> Сканировать QR-код</button>}</>}
          </section>
          <div className="section-title attendance-history-title"><h2>Моя история</h2><button className="text-button" onClick={() => flash('Показана история за семестр')}>За семестр <ChevronDown size={15}/></button></div>
          <section className="surface history-list">{[{ date: '23 декабря', title: 'Математический анализ', time: '09:00 · Ауд. 312', state: attendanceMarked ? 'Есть' : 'Отметка открыта' }, { date: '21 декабря', title: 'Базы данных', time: '10:40 · Ауд. 204', state: 'Есть' }, { date: '18 декабря', title: 'Английский язык', time: '12:40 · Ауд. 118', state: 'Есть' }].map((record) => <div className="history-row" key={record.date}><span className="history-date">{record.date}</span><span><strong>{record.title}</strong><small>{record.time}</small></span>{statusPill(record.state === 'Есть' ? 'Проверено' : 'На проверке', true)}</div>)}</section>
        </>}

        {page === 'announcements' && <>
          <PageHeader title="Объявления" subtitle="Новости университета и ваших курсов" />
          <div className="filter-row announcement-filters">{(['Все', 'Курсы', 'ВятГУ'] as const).map((tab) => <button key={tab} className={announcementTab === tab ? 'selected' : ''} onClick={() => setAnnouncementTab(tab)}>{tab}</button>)}</div>
          <section className="surface announcement-feed">{announcementList.filter((item) => announcementTab === 'Все' || (announcementTab === 'Курсы' ? item.course.includes('курса') : item.course.includes('ВятГУ'))).map((item) => <article className="announcement-item" key={item.title}><div className="announcement-meta"><span className="announce-icon"><Megaphone size={17}/></span><span>{item.course} · {item.date}</span></div><h2>{item.title}</h2><p>{item.text}</p></article>)}</section>
          {isTeacher && <>{showAnnouncementForm && <form className="inline-create" onSubmit={(event) => { event.preventDefault(); const title = newAnnouncementTitle.trim(); const text = newAnnouncementText.trim(); if (!title || !text) return; setAnnouncementList((list) => [{ title, text, course: 'Объявление ВятГУ', date: 'Сегодня' }, ...list]); setNewAnnouncementTitle(''); setNewAnnouncementText(''); setShowAnnouncementForm(false); flash('Объявление добавлено в демонстрационный прототип'); }}><label>Заголовок объявления<input value={newAnnouncementTitle} onChange={(event) => setNewAnnouncementTitle(event.target.value)} placeholder="Заголовок" required/></label><label>Текст объявления<textarea value={newAnnouncementText} onChange={(event) => setNewAnnouncementText(event.target.value)} placeholder="Сообщение для пользователей" rows={3} required/></label><button className="primary" type="submit">Опубликовать объявление</button></form>}<button className="primary announcement-create" onClick={() => setShowAnnouncementForm((value) => !value)}><Plus size={17}/> {showAnnouncementForm ? 'Скрыть форму' : 'Новое объявление'}</button></>}
        </>}

        {page === 'group' && <>
          <PageHeader title="Учебная группа" subtitle={group || 'Группа не выбрана'} back="profile" onBack={(value) => navigate(value as Page)} />
          <div className="group-overview surface"><span className="group-badge"><Users size={20}/></span><div><h2>{group || 'ИТ-21'}</h2><p>Институт математики и информационных систем</p></div><span className="count-badge">{members.length} участника</span></div>
          {!canManageGroup && <div className="permission-note"><LockKeyhole size={18}/><span><strong>Управление составом недоступно</strong><small>Изменять участников могут староста, преподаватель или администратор группы.</small></span></div>}
          <section className="surface members-list"><div className="section-title"><h2>Участники</h2>{canManageGroup && <button className="text-button" onClick={() => flash('Добавление участника доступно после подключения API') }><Plus size={15}/> Добавить</button>}</div>{members.map((member) => <div className="member-row" key={member.name}><span className="avatar pale">{member.initials}</span><span><strong>{member.name}</strong><small>{member.role}</small></span>{canManageGroup && member.name !== 'Алексей Климов' && <button className="member-action" aria-label={`Управление участником ${member.name}`} onClick={() => flash(`Настройки участника ${member.name}`)}><MoreHorizontal size={19}/></button>}</div>)}</section>
        </>}

        {page === 'profile' && <>
          <ProfilePage
            status={profileStatus}
            error={profileError}
            user={user}
            group={group}
            groups={userGroups}
            groupBusy={groupBusy}
            role={role}
            demoState={demoState}
            onDemoStateChange={(value) => setDemoState(value as DemoState)}
            onSelectGroup={(groupId) => void selectUserGroup(groupId)}
            onOpenGroup={() => navigate('group')}
            onOpenAnnouncements={() => navigate('announcements')}
            onHelp={() => flash('Справка будет доступна в следующем этапе интерфейса')}
          />
        </>}
      </div>
    </main>

    <nav className="mobile-nav" aria-label="Основная навигация">{nav.map((item) => <button key={item.id} className={page === item.id || (item.id === 'courses' && page === 'course') ? 'active' : ''} aria-current={page === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}><item.icon size={19}/><span>{item.label}</span>{item.id === 'review' && <i className="mobile-dot"/>}</button>)}</nav>
    {toast && <div className="toast" role="status"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}
