import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, Clock3,
  FileText, LayoutDashboard, LockKeyhole, LogIn, Megaphone,
  MoreHorizontal, Plus, QrCode, RefreshCw, Search, Settings2, ShieldCheck,
  Upload, UserRound, Users,
} from 'lucide-react';
import { announcements, assignments, courses, lessons, materials, members, submissions, type Assignment } from './data';
import './style.css';

type Provider = 'max' | 'vk' | 'telegram';
type BotLaunch = { provider: Provider; launchData: string } | null;
type Role = 'Студент' | 'Преподаватель' | 'Староста' | 'Администратор';
type Page = 'home' | 'schedule' | 'courses' | 'course' | 'assignment' | 'review' | 'attendance' | 'announcements' | 'group' | 'profile';
type DemoState = 'normal' | 'loading' | 'offline' | 'no-schedule';

declare global {
  interface Window {
    WebApp?: { initData?: string };
    Telegram?: { WebApp?: { initData?: string; ready?: () => void; expand?: () => void; requestFullscreen?: () => void } };
  }
}

function readBotLaunch(): BotLaunch {
  const telegramData = window.Telegram?.WebApp?.initData;
  if (telegramData) return { provider: 'telegram', launchData: telegramData };
  const maxData = window.WebApp?.initData;
  if (maxData) return { provider: 'max', launchData: maxData };
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const maxHashData = hash.get('WebAppData');
  if (maxHashData) return { provider: 'max', launchData: window.location.hash.slice(1) };
  const query = window.location.search.slice(1);
  if (new URLSearchParams(query).has('vk_user_id')) return { provider: 'vk', launchData: query };
  return null;
}

async function postBotIdentity(path: string, payload: Record<string, string>) {
  const response = await fetch(`/api/bot/v1/identities/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error?.message || 'Не удалось войти в UniFlow');
  return result.data as { token: string; tokenType: string; expiresIn: string | number };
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
const weekLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

function App() {
  const [launch] = useState<BotLaunch>(() => readBotLaunch());
  const [authStatus, setAuthStatus] = useState<'checking' | 'claim' | 'ready' | 'error'>(launch ? 'checking' : 'claim');
  const [authError, setAuthError] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [claimCode, setClaimCode] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [claimBusy, setClaimBusy] = useState(false);
  const [page, setPage] = useState<Page>('home');
  const [role, setRole] = useState<Role>('Студент');
  const [group, setGroup] = useState('ИТ-21');
  const [courseList, setCourseList] = useState(courses);
  const [assignmentList, setAssignmentList] = useState(assignments);
  const [announcementList, setAnnouncementList] = useState(announcements);
  const [day, setDay] = useState(2);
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
    if (launch?.provider === 'telegram') {
      window.Telegram?.WebApp?.ready?.();
      window.Telegram?.WebApp?.expand?.();
      window.Telegram?.WebApp?.requestFullscreen?.();
    }
    if (!launch) return;
    let active = true;
    postBotIdentity('authenticate', { provider: launch.provider, launchData: launch.launchData })
      .then(({ token }) => { if (active) { setSessionToken(token); setAuthStatus('ready'); } })
      .catch((error: Error) => {
        if (active) {
          setAuthError(error.message);
          setAuthStatus(error.message.includes('не привязан') ? 'claim' : 'error');
        }
      });
    return () => { active = false; };
  }, [launch]);

  const submitClaim = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!launch) return;
    setClaimBusy(true);
    setAuthError('');
    try {
      const { token } = await postBotIdentity('claim', {
        provider: launch.provider,
        launchData: launch.launchData,
        email: studentEmail.trim(),
        claimCode: claimCode.trim(),
      });
      setSessionToken(token);
      setAuthStatus('ready');
    } catch (error) {
      setAuthError((error as Error).message);
    } finally {
      setClaimBusy(false);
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
  const dayLessons = lessons.filter((lesson) => lesson.day === ((day + week * 7) % 7));
  const selectedDate = new Date(2026, 11, 21 + day + week * 7);
  const dayTitle = week === 0 && day === 2 ? 'Сегодня, 23 декабря' : selectedDate.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  const weekStartDate = new Date(2026, 11, 21 + week * 7);
  const weekEndDate = new Date(2026, 11, 27 + week * 7);
  const weekTitle = weekStartDate.getMonth() === weekEndDate.getMonth()
    ? `${weekStartDate.getDate()}–${weekEndDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}`
    : `${weekStartDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} — ${weekEndDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  const getAssignmentStatus = (assignment: Assignment) => grades[assignment.id] ? 'Проверено' : sent[assignment.id] ? 'На проверке' : submitted[assignment.id] ? 'Сдано' : assignment.status;
  const shownAssignments = assignmentList.filter((assignment) => assignment.course === currentCourse.title && (statusFilter === 'Все' || getAssignmentStatus(assignment) === statusFilter));
  const upcomingAssignments = assignmentList.filter((item) => !submitted[item.id] && getAssignmentStatus(item) === 'Предстоит').slice(0, 2);

  if (authStatus !== 'ready') {
    return <main className="auth-screen"><section className="auth-card">
      <div className="auth-brand"><span className="brand-mark">U</span><strong>UniFlow</strong></div>
      <h1>Войдите через бот</h1>
      <p className="muted">Учебные разделы доступны после подтверждения аккаунта ВятГУ.</p>
      {!launch && <div className="auth-note"><LockKeyhole size={18}/><span>Откройте UniFlow из бота MAX, VK или Telegram, чтобы продолжить.</span></div>}
      {authStatus === 'checking' && <div className="auth-note"><span className="spinner"/>Проверяем привязку аккаунта…</div>}
      {authStatus === 'error' && <div className="auth-error" role="alert">{authError || 'Не удалось проверить запуск приложения. Откройте UniFlow через бота ещё раз.'}<button onClick={() => window.location.reload()}><RefreshCw size={15}/> Повторить</button></div>}
      {launch && authStatus === 'claim' && <form className="auth-form" onSubmit={submitClaim}>
        <label className="field">Почта ВятГУ<input type="email" autoComplete="email" required value={studentEmail} onChange={(event) => setStudentEmail(event.target.value)} placeholder="student@vyatsu.ru"/></label>
        <label className="field">Одноразовый код<input required minLength={8} maxLength={128} autoComplete="one-time-code" value={claimCode} onChange={(event) => setClaimCode(event.target.value)} placeholder="Код из письма"/></label>
        {authError && <p className="auth-error" role="alert">{authError}</p>}
        <button className="primary wide" disabled={claimBusy}>{claimBusy ? <><span className="spinner"/> Проверяем код…</> : <><LogIn size={17}/> Подтвердить и войти</>}</button>
      </form>}
      <small>Демо-данные в учебных разделах будут отмечены отдельно.</small>
    </section></main>;
  }

  const navButton = (item: typeof nav[number]) => <button key={item.id} className={page === item.id || (item.id === 'courses' && page === 'course') ? 'active' : ''} aria-current={page === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}><item.icon size={20}/><span>{item.label}</span>{item.id === 'review' && <b className="nav-count">2</b>}</button>;

  const statusPill = (status: string, small = false) => {
    const cls = status === 'Проверено' ? 'success' : status === 'На проверке' ? 'reviewing' : status === 'Сдано' ? 'submitted' : 'upcoming';
    return <span className={`status-pill ${cls}${small ? ' small-pill' : ''}`}><i/>{status}</span>;
  };

  const lessonItem = (lesson: typeof lessons[number]) => <div className="lesson-row" key={lesson.id}>
    <div className="lesson-time"><b>{lesson.start}</b><span>{lesson.end}</span></div>
    <span className={`course-dot ${lesson.color}`}/>
    <div className="lesson-info"><strong>{lesson.title}</strong><span>{lesson.kind} · {lesson.teacher}</span><small>{lesson.room}</small></div>
    {lesson.id === 'l6' && !isTeacher && <button className="inline-link" onClick={() => navigate('attendance')}>Отметка <ChevronRight size={15}/></button>}
  </div>;

  const assignmentRow = (assignment: Assignment) => {
    const localStatus = getAssignmentStatus(assignment);
    return <button className="assignment-row" key={assignment.id} onClick={() => openAssignment(assignment.id)}>
      <span className="file-mark"><FileText size={18}/></span><span className="assignment-copy"><strong>{assignment.title}</strong><small>{assignment.course} · {assignment.due}</small>{statusPill(localStatus, true)}</span><ChevronRight size={18}/>
    </button>;
  };

  const pageHeader = (title: string, subtitle?: string, back?: Page) => <div className="page-heading">
    {back && <button className="back-button" onClick={() => navigate(back)} aria-label="Назад"><ArrowLeft size={19}/></button>}
    <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
  </div>;

  return <div className="app-shell">
    <aside className="side-rail">
      <button className="brand" onClick={() => navigate('home')}><span className="brand-mark">U</span><span>UniFlow</span></button>
      <div className="rail-caption">УЧЕБНОЕ ПРОСТРАНСТВО</div>
      <nav className="rail-nav" aria-label="Основная навигация">{navButton(nav[0])}{navButton(nav[1])}{navButton(nav[2])}{isTeacher && navButton(teacherNav[2])}{!isTeacher && navButton(studentNav[3])}{navButton(nav[nav.length - 1])}</nav>
      <button className="rail-group" onClick={() => navigate('group')}><Users size={17}/><span><b>{group || 'Выбрать группу'}</b><small>Учебная группа</small></span><ChevronRight size={16}/></button>
      <button className="rail-profile" onClick={() => navigate('profile')}><span className="avatar">АК</span><span><b>Алексей Климов</b><small>{role}</small></span><ChevronRight size={16}/></button>
    </aside>

    <main className="main-area">
      <header className="topbar"><button className="mobile-brand" onClick={() => navigate('home')}><span className="brand-mark">U</span><strong>UniFlow</strong></button><div className="topbar-group"><span className="group-desktop">{group || 'Группа не выбрана'}</span><button className="icon-button" aria-label="Профиль" onClick={() => navigate('profile')}><UserRound size={20}/></button></div></header>
      <div className="content-wrap">
        <div className="demo-note"><span className="demo-point"/><span>Учебные данные показаны для демонстрации</span>{sessionToken && <span className="session-state">Сессия активна</span>}</div>

        {page === 'home' && <>
          {isTeacher ? <>
            {pageHeader('Рабочий день', `Среда, 23 декабря · ${group}`)}
            <section className="teacher-next surface">
              <div><span className="subtle-label">БЛИЖАЙШАЯ ПАРА</span><h2>Базы данных</h2><p>Практика · 10:40–12:10 · Ауд. 204</p></div>
              <div className="teacher-next-actions"><button className="secondary-button" onClick={() => navigate('schedule')}><CalendarDays size={16}/> Расписание</button><button className="secondary-button" onClick={() => navigate('attendance')}><QrCode size={17}/> Посещаемость</button></div>
            </section>
            <div className="section-title"><h2>Требуют проверки</h2><button className="text-button" onClick={() => navigate('review')}>Все работы <ArrowRight size={15}/></button></div>
            <section className="surface compact-list">{submissions.filter((item) => item.status === 'На проверке').slice(0, 2).map((item) => <button className="review-preview" key={item.name} onClick={() => navigate('review')}><span className="avatar pale">{item.name.split(' ').map((part) => part[0]).join('')}</span><span><strong>{item.name}</strong><small>{item.work} · {item.time}</small></span>{statusPill('На проверке', true)}</button>)}</section>
            <div className="teacher-actions"><button className="action-tile" onClick={() => navigate('review')}><FileText size={19}/><span><b>Сдачи студентов</b><small>2 работы ждут проверки</small></span><ChevronRight size={17}/></button><button className="action-tile" onClick={() => navigate('attendance')}><ClipboardCheck size={19}/><span><b>Отметка посещаемости</b><small>{attendanceOpen ? 'Открыта для пары' : 'Сессия закрыта'}</small></span><ChevronRight size={17}/></button></div>
          </> : <>
            {pageHeader('Доброе утро, Алексей', group ? `${group} · Среда, 23 декабря` : 'Выберите группу, чтобы увидеть расписание')}
        {!group ? <section className="empty-panel"><div className="empty-icon"><Users size={22}/></div><h2>Сначала выберите учебную группу</h2><p>Расписание, курсы и учебные дела привязаны к вашей группе.</p><button className="primary" onClick={() => navigate('profile')}>Выбрать группу</button></section> : demoState === 'loading' ? <section className="loading-stack" aria-label="Загрузка учебных данных"><div/><div/><div/></section> : demoState === 'offline' ? <section className="state-panel"><div className="state-icon error-icon"><RefreshCw size={20}/></div><h2>Не удалось загрузить учебные данные</h2><p>Проверьте подключение и повторите попытку.</p><button className="secondary-button" onClick={() => setDemoState('normal')}><RefreshCw size={16}/> Повторить</button></section> : <>
              <section className="next-class surface">
                <div className="next-class-top"><span className="subtle-label">СЛЕДУЮЩАЯ ПАРА</span><button className="text-button" onClick={() => navigate('schedule')}>Всё расписание <ArrowRight size={15}/></button></div>
                <div className="next-class-main"><div className="large-time"><strong>09:00</strong><span>до 10:30</span></div><div className="next-class-info"><h2>Математический анализ</h2><p>Лекция · Е. В. Соколова</p><div className="room-line"><span><span className="pin-dot"/>Ауд. 312</span><span>Главный корпус</span></div></div></div>
                <div className="class-footer"><span><Clock3 size={15}/> Начнётся через 25 минут</span><button className="primary" onClick={() => navigate('attendance')}>Посещаемость <ChevronRight size={16}/></button></div>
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
          {pageHeader('Расписание', group || 'Выберите группу в профиле')}
          {!group ? <section className="empty-panel"><h2>Для расписания нужна учебная группа</h2><button className="primary" onClick={() => navigate('profile')}>Выбрать группу</button></section> : demoState === 'no-schedule' ? <section className="empty-panel"><div className="empty-icon"><CalendarDays size={21}/></div><h2>Расписания на этот день пока нет</h2><p>Выберите другой день или вернитесь к текущей неделе.</p><button className="secondary-button" onClick={() => setDemoState('normal')}>Показать расписание</button></section> : <section className="surface schedule-surface">
            <div className="week-controls"><button className="icon-button" aria-label="Предыдущая неделя" onClick={() => setWeek((value) => value - 1)}><ArrowLeft size={18}/></button><h2>{weekTitle}</h2><button className="icon-button" aria-label="Следующая неделя" onClick={() => setWeek((value) => value + 1)}><ArrowRight size={18}/></button></div>
            <div className="day-picker">{weekLabels.map((label, index) => <button key={label} className={day === index ? 'selected' : ''} onClick={() => setDay(index)}><span>{label}</span><b>{new Date(2026, 11, 21 + index + week * 7).getDate()}</b></button>)}</div>
            <div className="schedule-day-heading"><h2>{dayTitle}</h2><span>{dayLessons.length ? `${dayLessons.length} ${dayLessons.length === 1 ? 'пара' : 'пары'}` : 'Занятий нет'}</span></div>
            {dayLessons.length ? <div className="lesson-list">{dayLessons.map(lessonItem)}</div> : <div className="schedule-empty"><CalendarDays size={21}/><p>На этот день занятий нет</p><span>Можно открыть соседний день в календаре выше.</span></div>}
          </section>}
        </>}

        {page === 'courses' && <>
          {pageHeader(isTeacher ? 'Курсы' : 'Мои курсы', group)}
          <div className="course-list">{courseList.map((course) => <button className="course-card surface" key={course.id} onClick={() => { setCourseId(course.id); setCourseTab('Задания'); navigate('course'); }}><span className={`course-icon ${course.color}`}>{course.initials}</span><span className="course-card-copy"><strong>{course.title}</strong><small>{course.teacher}</small><em>{course.progress}</em></span><ChevronRight size={18}/></button>)}</div>
          {isTeacher && <>{showCourseForm && <form className="inline-create" onSubmit={(event) => { event.preventDefault(); const title = newCourseTitle.trim(); if (!title) return; const created = { id: `course-${Date.now()}`, title, teacher: 'Алексей Климов', room: 'Ауд. не указана', color: 'blue', initials: title.slice(0, 2).toLocaleUpperCase('ru-RU'), progress: 'Курс создан' }; setCourseList((list) => [...list, created]); setNewCourseTitle(''); setShowCourseForm(false); flash('Курс добавлен в демонстрационный прототип'); }}><label>Название курса<input value={newCourseTitle} onChange={(event) => setNewCourseTitle(event.target.value)} placeholder="Например, Основы программирования" required/></label><button className="primary" type="submit">Создать курс</button></form>}<button className="outline-action" onClick={() => setShowCourseForm((value) => !value)}><Plus size={17}/> {showCourseForm ? 'Скрыть форму' : 'Создать курс'}</button></>}
        </>}

        {page === 'course' && <>
          {pageHeader(currentCourse.title, `${currentCourse.teacher} · ${group}`, 'courses')}
          <div className="course-meta"><span className={`course-icon ${currentCourse.color}`}>{currentCourse.initials}</span><div><strong>{currentCourse.room}</strong><small>Учебная группа {group}</small></div><button className="more-button" aria-label="Состав группы" onClick={() => navigate('group')}><Users size={18}/></button></div>
          <section className="surface course-content">
            <div className="tab-bar" role="tablist" aria-label="Разделы курса">{(['Задания', 'Материалы', 'Объявления'] as const).map((tab) => <button key={tab} role="tab" aria-selected={courseTab === tab} className={courseTab === tab ? 'chosen' : ''} onClick={() => setCourseTab(tab)}>{tab}</button>)}</div>
            {courseTab === 'Задания' && <><div className="filter-row">{(['Все', 'Предстоит', 'Сдано', 'На проверке', 'Проверено'] as const).map((filter) => <button key={filter} className={statusFilter === filter ? 'selected' : ''} onClick={() => setStatusFilter(filter)}>{filter}</button>)}</div>{shownAssignments.length ? <div className="assignments-list">{shownAssignments.map(assignmentRow)}</div> : <div className="inline-empty">Нет заданий с таким статусом.</div>}{isTeacher && <>{showAssignmentForm && <form className="inline-create" onSubmit={(event) => { event.preventDefault(); const title = newAssignmentTitle.trim(); const due = newAssignmentDue.trim(); if (!title || !due) return; const created: Assignment = { id: `assignment-${Date.now()}`, title, course: currentCourse.title, due, status: 'Предстоит' }; setAssignmentList((list) => [created, ...list]); setNewAssignmentTitle(''); setNewAssignmentDue(''); setShowAssignmentForm(false); setStatusFilter('Все'); flash('Задание добавлено в демонстрационный прототип'); }}><label>Название задания<input value={newAssignmentTitle} onChange={(event) => setNewAssignmentTitle(event.target.value)} placeholder="Название работы" required/></label><label>Срок сдачи<input value={newAssignmentDue} onChange={(event) => setNewAssignmentDue(event.target.value)} placeholder="Например, 25 декабря, 18:00" required/></label><button className="primary" type="submit">Добавить задание</button></form>}<button className="outline-action" onClick={() => setShowAssignmentForm((value) => !value)}><Plus size={17}/> {showAssignmentForm ? 'Скрыть форму' : 'Добавить задание'}</button></>}</>}
            {courseTab === 'Материалы' && <div className="material-list">{materials.map((material) => <button key={material.title} className="material-row" onClick={() => flash(`Открытие файла «${material.title}» доступно после подключения хранилища`)}><span className="file-mark"><FileText size={18}/></span><span><strong>{material.title}</strong><small>{material.meta}</small></span><ArrowDownToLine size={17}/></button>)}</div>}
            {courseTab === 'Объявления' && <><div className="announcements-list">{announcementList.filter((item) => item.course.includes(currentCourse.title) || item.course.includes('ВятГУ')).map((item) => <article className="announcement-item" key={item.title}><div><strong>{item.title}</strong><small>{item.course} · {item.date}</small></div><p>{item.text}</p></article>)}</div>{isTeacher && <form className="inline-create" onSubmit={(event) => { event.preventDefault(); const title = newAnnouncementTitle.trim(); const text = newAnnouncementText.trim(); if (!title || !text) return; setAnnouncementList((list) => [{ title, text, course: `Объявление курса · ${currentCourse.title}`, date: 'Сегодня' }, ...list]); setNewAnnouncementTitle(''); setNewAnnouncementText(''); flash('Объявление добавлено в демонстрационный прототип'); }}><label>Новое объявление<input value={newAnnouncementTitle} onChange={(event) => setNewAnnouncementTitle(event.target.value)} placeholder="Заголовок" required/></label><label>Текст объявления<textarea value={newAnnouncementText} onChange={(event) => setNewAnnouncementText(event.target.value)} placeholder="Что нужно сообщить группе?" rows={3} required/></label><button className="primary" type="submit"><Plus size={16}/> Опубликовать в курсе</button></form>}</>}
          </section>
        </>}

        {page === 'assignment' && <>
          {pageHeader(currentAssignment.title, currentAssignment.course, 'course')}
          <section className="surface assignment-detail">
            <div className="assignment-facts"><div><span>Срок сдачи</span><strong>{currentAssignment.due}</strong></div><div><span>Статус работы</span>{statusPill(grades[currentAssignment.id] ? 'Проверено' : sent[currentAssignment.id] ? 'На проверке' : submitted[currentAssignment.id] ? 'Сдано' : currentAssignment.status)}</div></div>
            <div className="detail-section"><h2>Условие задания</h2><p>Подготовьте работу по материалам курса и отправьте файл на проверку. После отправки здесь появится статус и результат.</p></div>
            <div className="detail-section"><h2>Вариант задания</h2><label className="select-wrap"><select defaultValue={currentAssignment.variant || 'Вариант 1'} aria-label="Выбрать вариант задания">{['Вариант 1', 'Вариант 3', 'Вариант 7', 'Вариант 12'].map((variant) => <option key={variant}>{variant}</option>)}</select><ChevronDown size={17}/></label></div>
            <div className="detail-section"><h2>Работа</h2>{submitted[currentAssignment.id] ? <div className="attached-file"><FileText size={18}/><span><strong>{submitted[currentAssignment.id]}</strong><small>{grades[currentAssignment.id] ? `Оценка: ${grades[currentAssignment.id]}` : sent[currentAssignment.id] ? 'Файл отправлен · ожидает проверки' : 'Файл добавлен · готов к отправке'}</small></span>{statusPill(grades[currentAssignment.id] ? 'Проверено' : sent[currentAssignment.id] ? 'На проверке' : 'Сдано', true)}</div> : <label className="upload-zone"><input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const valid = /\.(pdf|docx)$/i.test(file.name); if (!valid) { setFileError('Поддерживаются файлы PDF и DOCX.'); return; } setFileError(''); setSubmitted((value) => ({ ...value, [currentAssignment.id]: file.name })); setSent((value) => ({ ...value, [currentAssignment.id]: false })); flash('Файл добавлен в демонстрационный прототип'); }}/><span className="upload-icon"><Upload size={19}/></span><strong>Выберите файл работы</strong><small>Формат PDF или DOCX</small><span className="browse-file">Открыть файлы</span></label>}{fileError && <p className="form-error" role="alert">{fileError}</p>}{submitted[currentAssignment.id] && !sent[currentAssignment.id] && <button className="text-button replace-file" onClick={() => setSubmitted((value) => { const next = { ...value }; delete next[currentAssignment.id]; return next; })}>Заменить файл</button>}</div>
            {!grades[currentAssignment.id] && <button className="primary wide submit-work" disabled={!submitted[currentAssignment.id] || !!sent[currentAssignment.id]} onClick={() => { setSent((value) => ({ ...value, [currentAssignment.id]: true })); flash('Работа отправлена на проверку'); }}>{sent[currentAssignment.id] ? 'Отправлено на проверку' : 'Отправить на проверку'}{!sent[currentAssignment.id] && <ArrowRight size={17}/>}</button>}
          </section>
        </>}

        {page === 'review' && <>
          {pageHeader('Проверка работ', `Курс «Базы данных» · ${group}`)}
          <section className="review-toolbar"><span>Ожидают проверки <b>{submissions.filter((item) => item.status === 'На проверке').length}</b></span><label><Search size={16}/><select aria-label="Фильтр по курсу"><option>Все курсы</option><option>Базы данных</option><option>Математический анализ</option></select><ChevronDown size={15}/></label></section>
          <section className="surface review-list">{submissions.length ? submissions.map((item) => { const reviewGrade = reviewGrades[item.name]; const status = reviewGrade ? 'Проверено' : item.status; return <article className="submission-card" key={`${item.name}-${item.work}`}><div className="submission-head"><span className="avatar pale">{item.name.split(' ').map((part) => part[0]).join('')}</span><div><strong>{item.name}</strong><small>{item.work} · {item.time}</small></div>{statusPill(status, true)}</div><button className="file-download" onClick={() => flash(`Открытие «${item.file}» доступно после подключения хранилища`)}><FileText size={17}/><span>{item.file}</span><ArrowDownToLine size={16}/></button>{reviewGrade && <p className="saved-grade">Оценка: <strong>{reviewGrade} / 100</strong></p>}{item.status === 'На проверке' && !reviewGrade && <form className="grade-row" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const grade = String(data.get('grade') || '').trim(); if (!grade) return; setReviewGrades((value) => ({ ...value, [item.name]: grade })); flash(`Оценка ${grade} сохранена`); }}><label><span className="sr-only">Оценка для {item.name}</span><input name="grade" type="number" min="0" max="100" placeholder="Балл" required/></label><button className="primary" type="submit">Проверено</button></form>}</article>; }) : <div className="review-empty"><span className="empty-icon"><CheckCircle2 size={21}/></span><strong>Все работы проверены</strong><small>Новые сдачи появятся здесь.</small></div>}</section>
        </>}

        {page === 'attendance' && <>
          {pageHeader('Посещаемость', group || 'Выберите учебную группу')}
          <section className="surface attendance-session"><div className="attendance-heading"><span className="attendance-icon"><QrCode size={21}/></span><div><span className="subtle-label">{isTeacher ? 'СЕГОДНЯ · ПРАКТИКА' : 'БЛИЖАЙШАЯ ПАРА'}</span><h2>{isTeacher ? 'Базы данных' : 'Математический анализ'}</h2><p>{isTeacher ? '10:40 · Ауд. 204' : '09:00 · Ауд. 312'}</p></div><span className={`live-status ${attendanceOpen ? 'live' : ''}`}><i/>{attendanceOpen ? 'Открыта' : 'Закрыта'}</span></div>
            {isTeacher ? <><div className="attendance-actions"><button className={attendanceOpen ? 'secondary-button' : 'primary'} onClick={() => { setAttendanceOpen((value) => !value); flash(attendanceOpen ? 'Отметка закрыта' : 'Отметка открыта'); }}>{attendanceOpen ? 'Закрыть отметку' : 'Открыть отметку'}</button><span>{markedMembers.length} из {members.length} отметились</span></div><div className="attendance-roster">{members.map((member) => <div className="roster-row" key={member.name}><span className="avatar pale">{member.initials}</span><span><strong>{member.name}</strong><small>{member.role}</small></span><button className={markedMembers.includes(member.name) ? 'mark-button marked' : 'mark-button'} disabled={!attendanceOpen} onClick={() => setMarkedMembers((list) => list.includes(member.name) ? list.filter((name) => name !== member.name) : [...list, member.name])}>{markedMembers.includes(member.name) ? <><Check size={15}/> Есть</> : 'Отметить'}</button></div>)}</div></> : <><div className="qr-student-state">{attendanceMarked ? <><div className="success-check"><Check size={24}/></div><div><strong>Вы отмечены</strong><span>Сегодня, 09:02 · Математический анализ</span></div></> : <><div className="qr-symbol"><QrCode size={28}/></div><div><strong>{attendanceOpen ? 'Отсканируйте QR-код преподавателя' : 'Отметка пока закрыта'}</strong><span>{attendanceOpen ? 'Камера откроется после нажатия кнопки' : 'История отметок доступна ниже'}</span></div></>}</div>{!attendanceMarked && <button className="primary wide" disabled={!attendanceOpen} onClick={() => { setAttendanceMarked(true); flash('Посещение отмечено в демонстрационном прототипе'); }}><QrCode size={17}/> Сканировать QR-код</button>}</>}
          </section>
          <div className="section-title attendance-history-title"><h2>Моя история</h2><button className="text-button" onClick={() => flash('Показана история за семестр')}>За семестр <ChevronDown size={15}/></button></div>
          <section className="surface history-list">{[{ date: '23 декабря', title: 'Математический анализ', time: '09:00 · Ауд. 312', state: attendanceMarked ? 'Есть' : 'Отметка открыта' }, { date: '21 декабря', title: 'Базы данных', time: '10:40 · Ауд. 204', state: 'Есть' }, { date: '18 декабря', title: 'Английский язык', time: '12:40 · Ауд. 118', state: 'Есть' }].map((record) => <div className="history-row" key={record.date}><span className="history-date">{record.date}</span><span><strong>{record.title}</strong><small>{record.time}</small></span>{statusPill(record.state === 'Есть' ? 'Проверено' : 'На проверке', true)}</div>)}</section>
        </>}

        {page === 'announcements' && <>
          {pageHeader('Объявления', 'Новости университета и ваших курсов')}
          <div className="filter-row announcement-filters">{(['Все', 'Курсы', 'ВятГУ'] as const).map((tab) => <button key={tab} className={announcementTab === tab ? 'selected' : ''} onClick={() => setAnnouncementTab(tab)}>{tab}</button>)}</div>
          <section className="surface announcement-feed">{announcementList.filter((item) => announcementTab === 'Все' || (announcementTab === 'Курсы' ? item.course.includes('курса') : item.course.includes('ВятГУ'))).map((item) => <article className="announcement-item" key={item.title}><div className="announcement-meta"><span className="announce-icon"><Megaphone size={17}/></span><span>{item.course} · {item.date}</span></div><h2>{item.title}</h2><p>{item.text}</p></article>)}</section>
          {isTeacher && <>{showAnnouncementForm && <form className="inline-create" onSubmit={(event) => { event.preventDefault(); const title = newAnnouncementTitle.trim(); const text = newAnnouncementText.trim(); if (!title || !text) return; setAnnouncementList((list) => [{ title, text, course: 'Объявление ВятГУ', date: 'Сегодня' }, ...list]); setNewAnnouncementTitle(''); setNewAnnouncementText(''); setShowAnnouncementForm(false); flash('Объявление добавлено в демонстрационный прототип'); }}><label>Заголовок объявления<input value={newAnnouncementTitle} onChange={(event) => setNewAnnouncementTitle(event.target.value)} placeholder="Заголовок" required/></label><label>Текст объявления<textarea value={newAnnouncementText} onChange={(event) => setNewAnnouncementText(event.target.value)} placeholder="Сообщение для пользователей" rows={3} required/></label><button className="primary" type="submit">Опубликовать объявление</button></form>}<button className="primary announcement-create" onClick={() => setShowAnnouncementForm((value) => !value)}><Plus size={17}/> {showAnnouncementForm ? 'Скрыть форму' : 'Новое объявление'}</button></>}
        </>}

        {page === 'group' && <>
          {pageHeader('Учебная группа', group || 'Группа не выбрана', 'profile')}
          <div className="group-overview surface"><span className="group-badge"><Users size={20}/></span><div><h2>{group || 'ИТ-21'}</h2><p>Институт математики и информационных систем</p></div><span className="count-badge">{members.length} участника</span></div>
          {!canManageGroup && <div className="permission-note"><LockKeyhole size={18}/><span><strong>Управление составом недоступно</strong><small>Изменять участников могут староста, преподаватель или администратор группы.</small></span></div>}
          <section className="surface members-list"><div className="section-title"><h2>Участники</h2>{canManageGroup && <button className="text-button" onClick={() => flash('Добавление участника доступно после подключения API') }><Plus size={15}/> Добавить</button>}</div>{members.map((member) => <div className="member-row" key={member.name}><span className="avatar pale">{member.initials}</span><span><strong>{member.name}</strong><small>{member.role}</small></span>{canManageGroup && member.name !== 'Алексей Климов' && <button className="member-action" aria-label={`Управление участником ${member.name}`} onClick={() => flash(`Настройки участника ${member.name}`)}><MoreHorizontal size={19}/></button>}</div>)}</section>
        </>}

        {page === 'profile' && <>
          {pageHeader('Профиль', 'Аккаунт ВятГУ')}
          <section className="surface profile-card"><span className="avatar profile-avatar">АК</span><div><h2>Алексей Климов</h2><p>alexey.klimov@vyatsu.ru</p></div><ShieldCheck size={20}/></section>
          <section className="surface profile-section"><div className="section-title"><h2>Учебная группа</h2><span className="access-chip">Выбрана</span></div><label className="select-wrap"><select value={group} onChange={(event) => setGroup(event.target.value)} aria-label="Выбрать учебную группу"><option value="ИТ-21">ИТ-21 · 2 курс</option><option value="ИТ-22">ИТ-22 · 2 курс</option><option value="">Не выбрана</option></select><ChevronDown size={17}/></label><button className="profile-link" onClick={() => navigate('group')}><Users size={17}/><span>Состав группы и управление</span><ChevronRight size={17}/></button></section>
          <section className="surface profile-section"><div className="section-title"><h2>Режим интерфейса</h2><span className="demo-chip">Демо</span></div><p className="profile-help">Переключение показывает доступные экраны. Реальные права задаёт роль аккаунта.</p><label className="select-wrap"><select value={role} onChange={(event) => { setRole(event.target.value as Role); navigate('home'); }} aria-label="Роль для просмотра интерфейса"><option>Студент</option><option>Преподаватель</option><option>Староста</option><option>Администратор</option></select><ChevronDown size={17}/></label></section>
          <section className="surface profile-section"><div className="section-title"><h2>Предпросмотр состояний</h2><Settings2 size={17}/></div><p className="profile-help">Состояния интерфейса для проверки прототипа.</p><label className="select-wrap"><select value={demoState} onChange={(event) => setDemoState(event.target.value as DemoState)} aria-label="Состояние интерфейса"><option value="normal">Обычное</option><option value="loading">Загрузка</option><option value="offline">Ошибка сети</option><option value="no-schedule">Нет расписания</option></select><ChevronDown size={17}/></label></section>
          <button className="profile-link full-link" onClick={() => navigate('announcements')}><Megaphone size={17}/><span>Объявления</span><ChevronRight size={17}/></button>
          <button className="profile-link full-link" onClick={() => flash('Справка будет доступна в следующем этапе интерфейса')}><CircleHelp size={17}/><span>Помощь</span><ChevronRight size={17}/></button>
        </>}
      </div>
    </main>

    <nav className="mobile-nav" aria-label="Основная навигация">{nav.map((item) => <button key={item.id} className={page === item.id || (item.id === 'courses' && page === 'course') ? 'active' : ''} aria-current={page === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}><item.icon size={19}/><span>{item.label}</span>{item.id === 'review' && <i className="mobile-dot"/>}</button>)}</nav>
    {toast && <div className="toast" role="status"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}

createRoot(document.getElementById('root')!).render(<App/>);
