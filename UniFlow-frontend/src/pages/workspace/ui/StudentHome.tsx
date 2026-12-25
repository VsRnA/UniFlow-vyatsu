import { StudentInbox } from './StudentInbox';
import { notices } from '../model/inbox';
import { StudentAccount } from './account/StudentAccount';
import { StudentAssistant } from './StudentAssistant';
import { StudentTest } from './StudentTest';
import { initialTest, TestScreen } from '../model/test';
import { useEffect, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, ChevronRight,
  CheckCircle2, Home, Menu, TriangleAlert, UserRound, X,
} from 'lucide-react';
import { Artwork, BottomNavigation, Mascot, NavigationSidebar, type ArtworkName, type NavigationLink } from '../../../shared/ui';
import { demoAssignments, demoCourses, demoLessons, demoStudent, type HomeDestination } from '../model/home';
import { studyCourses, type StudyTab } from '../model/study';
import './student-home.css';
import { MobileMore, MobileAttendance, CurrentLesson, ProfileButton } from './StudentMore';
import { TaskList, AssistantPaused } from './TaskList';
import { StudentAssignment, initialAssignment, type AssignmentState } from './StudentAssignment';
import './student-test.css';
import { StudyCourse, StudyCourseList } from './StudyCourse';
import { StudentAttendance } from './StudentAttendance';
import StudentGrades from './StudentGrades';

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
  { id: 'attendance', label: 'Посещаемость', icon: 'clock.svg' },
  { id: 'grades', label: 'Оценки и экзамены', icon: 'award.svg' },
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

const destinationTitles: Record<HomeDestination, string> = {
  home: 'Главная', schedule: 'Расписание', courses: 'Курсы', tasks: 'Задания', profile: 'Профиль', attendance: 'Посещаемость', grades: 'Оценки и экзамены',
};

function SmallArtwork({ name, context }: { name: ArtworkName; context?: boolean }) {
  if (context && name === 'english') return <span className="ai-context-art"><img src="/design-system/assistant/english.svg" alt="" /></span>;
  if (context && name === 'algorithms') return <span className="ai-context-art">
    {['Connectors', 'Left', 'Top', 'Right'].map(layer => <img key={layer} src={`/design-system/assistant/Cube${layer}.svg`} alt="" />)}
  </span>;
  return <span className="student-home__artwork"><Artwork name={name} /></span>;
}

export default function StudentHome({ onSignOut }: { onSignOut: () => void }) {
  const [destination, setDestination] = useState<HomeDestination>(() => initialTest() === null ? 'home' : 'tasks');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [studyTab, setStudyTab] = useState<StudyTab>('materials');
  const [account, setAccount] = useState<'profile' | 'settings' | null>(null);
  const [examShortcut,setExamShortcut] = useState(false);
  const [detail, setDetail] = useState('');
  const inboxOpen = detail === 'Уведомления' || detail === 'Поиск по UniFlow';
  const [unread, setUnread] = useState(() => notices.slice(0, 3).map(item => item.title));
  const [calendarMode, setCalendarMode] = useState<'day' | 'week'>('day');
  const [calendarWeek, setCalendarWeek] = useState(0);
  const [calendarDay, setCalendarDay] = useState(2);
  const [qrActive, setQrActive] = useState(false);
  const [qrState, setQrState] = useState<'scan' | 'claimed' | 'expired' | 'camera-blocked'>('scan');

  const [assignment, setAssignment] = useState<AssignmentState | null>(initialAssignment);
  const [mobile, setMobile] = useState(() => matchMedia('(max-width: 600px)').matches);
  useEffect(() => {
    const query = matchMedia('(max-width: 600px)');
    const update = () => setMobile(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const more = mobile && !assignment && (destination === 'profile' || destination === 'attendance');
  const tasks = destination === 'tasks';
  const [testDeadline, setTestDeadline] = useState<number | null>(null);
  const [test, setTest] = useState(initialTest);
  const testing = testDeadline !== null;
  useEffect(() => {
    if (!testDeadline || test !== null) return;
    const timer = window.setTimeout(() => setTestDeadline(null), testDeadline - Date.now());
    return () => window.clearTimeout(timer);
  }, [testDeadline, test]);
  const open = (title: string) => {
    if (title === 'Оценки и экзамены' || title.startsWith('Экзамен ·') || title.startsWith('Оценка ·')) {
      setDetail('');
      setExamShortcut(title.startsWith('Экзамен ·'));
      setDestination('grades');
      window.scrollTo(0, 0);
      return;
    }
    if (title === 'Нормализация БД') {
      setDestination('tasks');
      setTest(testDeadline ? TestScreen.Resume : TestScreen.Conditions);
      return;
    }
    if (title === demoAssignments[0].title) {
      setAssignment('ordinary');
      window.scrollTo(0, 0);
      return;
    }
    if (title === 'Мой профиль' || title === 'Настройки') {
      setAccount(title === 'Настройки' ? 'settings' : 'profile');
      return;
    }
    setDetail(title);
  };
  const activeDestination = assignment ? 'tasks' : destination;
  const iconPath = (id: string, icon: string, desktop = false) => {
    if (inboxOpen && !desktop && activeDestination === 'home') {
      const icons: Record<string, string> = { home: 'home', schedule: 'schedule', courses: 'book', tasks: 'tasks', profile: 'more' };
      return 'inbox/' + icons[id] + '.svg';
    }
    if (more && !desktop) {
      if (id === 'profile') return 'attendance/more-square.svg';
      return (id === 'courses' ? 'assignment/' : 'study/') + icon;
    }
    if (assignment || tasks) {
      if (id === 'courses' || id === 'tasks' || (desktop && id === 'schedule')) {
        return 'assignment/' + (desktop ? 'desktop-' : '') + icon;
      }
      if (!desktop && id !== 'home') return 'study/' + icon;
    }
    return navigationIcon(id, id === activeDestination, icon, desktop);
  };
  const selectDestination = (id: string) => {
    if (id === 'profile' && !mobile) {
      setAccount('profile');
      return;
    }
    setAccount(null);
    setTest(null);
    setQrActive(false);
    setAssignment(null);
    setExamShortcut(false);
    setDestination(id as HomeDestination);
    setSelectedCourseId(null);
    if (id === 'schedule') setCalendarMode(window.matchMedia('(max-width: 820px)').matches ? 'day' : 'week');
    setDetail('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const startQrCheckIn = () => {
    setQrState('scan');
    setQrActive(true);
  };
  const assistantOpen = detail === 'ИИ-помощник' && !testing && !mobile;
  const mobileSelectedId = ['home', 'schedule', 'courses', 'tasks'].includes(activeDestination)
    ? activeDestination
    : 'profile';

  const inbox = inboxOpen && (
        <StudentInbox search={detail === 'Поиск по UniFlow'} mobile={mobile} unread={unread} setUnread={setUnread}
          onClose={() => setDetail('')}
          onOpen={target => {
            setDetail('');
            if (studyCourses.some(course => course.id === target)) {
              selectDestination('courses');
              setStudyTab('materials');
              setSelectedCourseId(target);
            } else if (['schedule', 'tasks', 'grades'].includes(target)) {
              selectDestination(target);
            } else {
              if (destination === 'grades') setDestination('home');
              open(target);
            }
          }}
        />
      );
  if (destination === 'grades' && !account) {
    return <><StudentGrades
      initialTab={examShortcut ? 'Экзамены' : 'Оценки'}
      onNotifications={() => setDetail('Уведомления')}
      onSettings={() => open('Настройки')}
      onNavigate={selectDestination}
      onOpenSubject={(subject) => {
        const course = studyCourses.find((item) => item.name === subject);
        if (course) setSelectedCourseId(course.id);
        setDestination('courses');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />{inbox}</>;
  }

  const mobileHeader = <>
                  <div className="student-home__profile-mobile">
                    <button className="student-home__profile-mobile-account" onClick={() => more ? open('Мой профиль') : selectDestination('profile')}>
                      <img src="/design-system/profile-avatar-reference.png" alt="" />
                      <span><b>Анна</b><small>ИТ-21 · 23 декабря</small></span>
                    </button>
                    <button className="student-home__mobile-assistant" aria-label="ИИ-помощник" onClick={() => open('ИИ-помощник')}><Mascot size="s" compact={tasks && testing} /></button>
                    <button className="student-home__mobile-notifications" aria-label="Уведомления" onClick={() => open('Уведомления')}><img src={tasks || more ? '/design-system/tasks/notification.svg' : '/design-system/figma-mobile/notification.svg'} alt="" /></button>
                  </div>
                  <button className="student-home__mobile-search" onClick={() => open('Поиск по UniFlow')}><img src={tasks || more ? '/design-system/tasks/search.svg' : '/design-system/figma-mobile/search-normal.svg'} alt="" /><span>Поиск по UniFlow</span></button>
  </>;

  return (
    <div className={tasks && !assignment ? "student-home task-page" : "student-home"}>
      {account ? <StudentAccount initial={account} onSignOut={onSignOut} mobile={mobile} navigate={selectDestination}
        open={open} close={() => setAccount(null)} /> : <>
      <NavigationSidebar
        role="Student"
        brand="UniFlow"
        selectedId={activeDestination}
        groups={[
          { title: 'Учёба', items: desktopNavigation.map(({ icon, ...item }) => ({
            ...item, icon: <img src={`/design-system/${iconPath(item.id, icon, true)}`} alt="" />,
          })) },
          { title: 'Университет', items: [
            { id: 'requests', label: 'Обращения', icon: <img src="/design-system/figma-mobile/message-question.svg" alt="" /> },
            { id: 'help', label: 'Помощь и FAQ', icon: <img src="/design-system/study/info.svg" alt="" /> },
          ] },
        ]}
        account={<><button className="student-home__sidebar-settings" type="button" onClick={() => open('Настройки')}><img src="/design-system/figma-mobile/setting-2.svg" alt="" /><span>Настройки</span></button>
          {!assistantOpen && <ProfileButton onClick={() => selectDestination('profile')} />}
        </>}
        onSelect={(id) => id === 'requests' ? open('Обращения') : id === 'help' ? open('Помощь и FAQ') : selectDestination(id)}
        className="student-home__sidebar"
      />
      <main className="student-home__main">
        {more ? (
          <div className="student-more" key={destination}>
            <header>{mobileHeader}
              {destination === 'attendance' && <CurrentLesson onScan={startQrCheckIn} />}
            </header>
            {destination === 'profile'
              ? <MobileMore onOpen={open} onNavigate={selectDestination} />
              : <MobileAttendance onOpen={open} />}
          </div>
        ) : test !== null ? (
          <StudentTest initial={test} deadline={testDeadline} setDeadline={setTestDeadline} close={() => setTest(null)} />
        ) : assignment ? (
          <StudentAssignment initial={assignment} onBack={() => setAssignment(null)} onOpen={open} />
        ) : <>
        <header className={`student-home__topbar${selectedCourseId && destination === 'courses' ? ' is-course-detail' : ''}${(tasks || destination === 'courses' && !selectedCourseId) ? ' is-course-list' : ''}`}>
          {destination === 'courses' && !selectedCourseId && <span className="student-study__topbar-title">Учёба</span>}
          {tasks && <span className="student-study__topbar-title">Задания</span>}
          {destination === 'home' && <h1 className="student-home__desktop-title">Главная</h1>}
          {destination === 'attendance' && <h1 className="student-home__desktop-title">Посещаемость</h1>}
          <button className="student-home__mobile-brand" onClick={() => selectDestination('home')} aria-label="На главную">UniFlow</button>
          <div className="student-home__top-actions">
            <button className="student-home__search" onClick={() => open('Поиск по UniFlow')}><img src={tasks ? '/design-system/tasks/search.svg' : '/design-system/figma-mobile/search-normal.svg'} alt="" /><span>Поиск по UniFlow</span></button>
            <button className="student-home__assistant-shortcut" onClick={() => open('ИИ-помощник')}><Mascot size="s" compact={tasks && testing} /> ИИ-помощник</button>
            <button className="student-home__icon-button" aria-label="Уведомления" onClick={() => open('Уведомления')}><img src="/design-system/figma-mobile/notification-outline.svg" alt="" />{unread.length > 0 && !inboxOpen && <i />}</button>
            <button className="student-home__profile-shortcut" onClick={() => selectDestination('profile')}><img className="student-home__header-avatar" src="/design-system/profile-avatar-reference.png" alt="" /><span><b>{demoStudent.name}</b><small>Студент · {demoStudent.group}</small></span></button>
          </div>
          <button className="student-home__menu" aria-label="Открыть профиль" onClick={() => selectDestination('profile')}><Menu size={21} /></button>
        </header>

        {(tasks || destination === 'courses' && !selectedCourseId) && <div className="student-home__hero study-mobile">{mobileHeader}</div>}
        {destination === 'home' ? (
          <div className="student-home__content">
            <div className="student-home__grid">
              <section className="student-home__day-column">
                <section className="student-home__hero">
                  {mobileHeader}
                  <div className="student-home__greeting"><h1>Привет, {demoStudent.name}!</h1><p>{demoStudent.day} · {demoStudent.group}</p></div>
                  <article className="student-home__current-lesson">
                    <div className="student-home__lesson-state"><span>Идёт сейчас</span><b>13 мин до конца</b></div>
                    <div className="student-home__current-main"><div><h2>Базы данных</h2><p>Смирнова О. В. · Лекция</p></div><SmallArtwork name="database" />
                      <div className="student-home__time-place"><span><small>Время</small>{assistantOpen && <img alt="" src="/design-system/assistant/clock.svg" />}<b>10:10–11:40</b></span><span><small>Место</small><b>Корпус 1 · ауд. 304</b></span></div>
                    </div>
                    <div className="student-home__attendance-row"><span><b>QR-перекличка</b><small>Открыта до 11:40</small></span><button onClick={startQrCheckIn}>Отметиться</button></div>
                    <button className="student-home__lesson-link" onClick={() => selectDestination('schedule')}>Открыть расписание <ArrowRight size={16} /></button>
                  </article>
                </section>

                <section className="student-home__section student-home__schedule-section">
                  <div className="student-home__section-heading"><h2>Далее сегодня</h2><button onClick={() => selectDestination('schedule')}>Расписание <ArrowRight size={16} /></button></div>
                  <div className="student-home__lesson-list">
                    {demoLessons.map((lesson) => <button className="student-home__lesson-row" key={lesson.title} onClick={() => open(lesson.title)}>
                      <span className="student-home__lesson-time"><b>{lesson.time}</b><small>{lesson.end}</small></span><i className={lesson.changed ? 'is-warning' : ''} /><span className="student-home__lesson-copy"><b>{lesson.title}</b><small>{lesson.description}</small><small className={lesson.changed ? 'is-warning-text' : ''}>{lesson.place}{lesson.changed && !assistantOpen ? ' · Аудитория изменена' : ''}</small></span><SmallArtwork context={assistantOpen} name={lesson.title === 'Алгоритмы' ? 'algorithms' : 'english'} /><ChevronRight size={18} />
                    </button>)}
                  </div>
                </section>

                <section className="student-home__section student-home__news-section">
                  <div className="student-home__section-heading"><h2>Новости и события</h2><button onClick={() => open('Новости и события')}>Все <ArrowRight size={16} /></button></div>
                  <div className="student-home__news-grid">
                    <button className="student-home__news-card" onClick={() => open('Студенческий научный семинар')}><span className="student-home__news-meta"><span>Событие</span><small>25 декабря</small></span><SmallArtwork name="seminar" /><b>Студенческий научный семинар</b></button>
                    <button className="student-home__news-card" onClick={() => open('График работы библиотеки')}><span className="student-home__news-meta"><span>Объявление</span><small>22 декабря</small></span><SmallArtwork name="library" /><b>График работы библиотеки</b></button>
                  </div>
                </section>
              </section>

              <aside className="student-home__study-column">
                <button className="student-home__schedule-alert" onClick={() => open('Изменение расписания')}><span>i</span><span><b>Аудитория изменена</b><small>Алгоритмы · 13:50 · корпус 2, ауд. 215</small></span><ChevronRight size={18} /></button>
                <section className="student-home__section student-home__assignments-section">
                  <div className="student-home__section-heading"><h2>Ближайшие задания</h2><button onClick={() => selectDestination('tasks')}>Все задания <ArrowRight size={16} /></button></div>
                  <div className="student-home__assignment-list">
                    {demoAssignments.map((assignment) => <button className="student-home__assignment" key={assignment.title} onClick={() => open(assignment.title)}><SmallArtwork name={assignment.artwork} /><span className="student-home__assignment-copy"><b>{assignment.title}</b><small>{assignment.course}</small></span><span className={assignment.due === 'Сегодня' ? 'student-home__due is-today' : 'student-home__due'}><b>{assignment.due}</b><small>{assignment.time}</small></span></button>)}
                  </div>
                </section>
                <section className="student-home__section student-home__grades-section">
                  <div className="student-home__section-heading"><h2>Оценки и экзамены</h2><button onClick={() => open('Оценки и экзамены')}>Все <ArrowRight size={16} /></button></div>
                  <div className="student-home__grade-grid">
                    <button className="student-home__grade-card student-home__exam-card" onClick={() => open('Экзамен · Базы данных')}><div><span>Экзамен</span><SmallArtwork name="exam" /></div><strong>26 дек.</strong><b>Базы данных</b><small>10:00 · корпус 1, ауд. 304</small></button>
                    <button className="student-home__grade-card" onClick={() => open('Оценка · Лабораторная № 3')}><div><span>Оценка</span><SmallArtwork name="laboratory" /></div><strong>8/10</strong><b>Лабораторная № 3</b><small>Базы данных · 21 дек.</small></button>
                  </div>
                </section>
                <section className="student-home__section student-home__course-update">
                  <div className="student-home__section-heading"><h2>Новое в курсах</h2><button onClick={() => selectDestination('courses')}>Все курсы <ArrowRight size={16} /></button></div>
                  <button className="student-home__course-update-row" onClick={() => open('Английский язык')}><SmallArtwork name="english" /><span><b>Английский язык</b><small>Новый материал · Unit 5</small></span><ArrowRight size={19} /></button>
                </section>
                <button className="student-home__ai-promo" onClick={() => open('ИИ-помощник')}><span><b>ИИ-помощник</b><small>Что нужно сдать сегодня?</small><span className="student-home__promo-action">Спросить</span></span><Mascot size="l" /></button>
              </aside>
            </div>
          </div>
        ) : tasks ? <TaskList deadline={testDeadline} onAssignment={() => setAssignment('ordinary')} onOpen={open} /> : destination === 'attendance' ? <StudentAttendance group={demoStudent.group} onMark={startQrCheckIn} /> : <DemoDestination
          destination={destination}
          selectedCourse={destination === 'courses' ? studyCourses.find((course) => course.id === selectedCourseId) ?? null : null}
          studyTab={studyTab}
          onStudyTabChange={setStudyTab}
          onSelectCourse={(id) => { setSelectedCourseId(id); setStudyTab('materials'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          onBack={() => selectDestination('home')}
          onOpen={open}
          calendarMode={calendarMode}
          onCalendarModeChange={setCalendarMode}
          calendarWeek={calendarWeek}
          onCalendarWeekChange={setCalendarWeek}
          calendarDay={calendarDay}
          onCalendarDayChange={setCalendarDay}
          onStartQr={startQrCheckIn}
          onSchedule={() => selectDestination('schedule')}
        />}
        </>}
      </main>
      <BottomNavigation items={destination === 'schedule' ? scheduleMobileNavigation : navigation} selectedId={activeDestination} onSelect={selectDestination} className="student-home__bottom-nav" />
      <nav className="student-home__figma-bottom-nav" aria-label="Основная навигация">
        {[
          { id: 'home', label: 'Главная', icon: 'home-2.svg' },
          { id: 'schedule', label: 'Расписание', icon: 'calendar.svg' },
          { id: 'courses', label: 'Учёба', icon: 'book.svg' },
          { id: 'tasks', label: 'Задания', icon: 'note.svg' },
          { id: 'profile', label: 'Ещё', icon: 'more-square.svg' },
        ].map((item) => <button key={item.id} className={item.id === mobileSelectedId ? 'is-selected' : ''} onClick={() => selectDestination(item.id)}>
          <img src={`/design-system/${iconPath(item.id, item.icon)}`} alt="" /><span>{item.label}</span>
        </button>)}
      </nav>

      </>}
      {qrActive && <QrExperience
        state={qrState}
        onStateChange={setQrState}
        onClose={() => setQrActive(false)}
        onOpenAttendance={() => selectDestination('attendance')}
        onOpenSchedule={() => selectDestination('schedule')}
      />}

      {inboxOpen ? inbox : detail === 'ИИ-помощник' ? (testing ? <AssistantPaused onClose={() => setDetail('')} /> : <StudentAssistant home={destination === 'home'} mobile={mobile} onClose={() => setDetail('')} />) : detail && <div className="student-home__dialog-backdrop" onClick={() => setDetail('')}>
        <section className="student-home__dialog" role="dialog" aria-modal="true" aria-labelledby="student-home-dialog-title" onClick={(event) => event.stopPropagation()}>
          <button className="student-home__dialog-close" aria-label="Закрыть" onClick={() => { setDetail(''); }}><X size={20} /></button>
          <span className="student-home__dialog-eyebrow">Демонстрационные данные</span><h2 id="student-home-dialog-title">{detail}</h2>
          <p>Этот экран пока работает на моковых данных. Позже здесь появится актуальная информация из UniFlow.</p>
          <button className="student-home__dialog-action" onClick={() => setDetail('')}>Понятно</button>
        </section>
      </div>}
    </div>
  );
}

function DemoDestination({ destination, selectedCourse, studyTab, onStudyTabChange, onSelectCourse, onBack, onOpen, calendarMode, onCalendarModeChange, calendarWeek, onCalendarWeekChange, calendarDay, onCalendarDayChange, onStartQr, onSchedule }: {
  destination: HomeDestination;
  selectedCourse: (typeof studyCourses)[number] | null;
  studyTab: StudyTab;
  onStudyTabChange: (tab: StudyTab) => void;
  onSelectCourse: (id: string) => void;
  onBack: () => void;
  onOpen: (title: string) => void;
  calendarMode: 'day' | 'week';
  onCalendarModeChange: (mode: 'day' | 'week') => void;
  calendarWeek: number;
  onCalendarWeekChange: (week: number) => void;
  calendarDay: number;
  onCalendarDayChange: (day: number) => void;
  onStartQr: () => void;
  onSchedule: () => void;
}) {
  return <section className={`student-home__destination${destination === 'courses' ? ' student-study' : ''}${selectedCourse ? ' is-course-detail' : ''}`}>
    {destination !== 'schedule' && destination !== 'courses' && <><button className="student-home__back" onClick={onBack}><ArrowLeft size={18} /> На главную</button><h1>{destinationTitles[destination]}</h1><p>Демонстрационные данные · {demoStudent.group}</p></>}
    {destination === 'schedule' && <ScheduleDestination
      mode={calendarMode}
      onModeChange={onCalendarModeChange}
      week={calendarWeek}
      onWeekChange={onCalendarWeekChange}
      day={calendarDay}
      onDayChange={onCalendarDayChange}
      onOpen={onOpen}
      onStartQr={onStartQr}
    />}
    {destination === 'courses' && (selectedCourse
      ? <StudyCourse course={selectedCourse} tab={studyTab} onTabChange={onStudyTabChange} onBack={() => onSelectCourse('')} onOpen={onOpen} onSelectCourse={onSelectCourse} />
      : <StudyCourseList onSelectCourse={onSelectCourse} />)}
    {destination === 'profile' && <div className="student-home__profile-card"><span className="student-home__avatar">А</span><span><b>{demoStudent.name} Иванова</b><small>Студент · группа {demoStudent.group}</small></span><button onClick={() => onOpen('Настройки профиля')}>Настроить профиль <ArrowRight size={15} /></button></div>}
    {destination === 'grades' && <div className="student-home__grade-grid"><button className="student-home__grade-card student-home__exam-card" onClick={() => onOpen('Экзамен · Базы данных')}><div><span>Экзамен</span><SmallArtwork name="exam" /></div><strong>26 дек.</strong><b>Базы данных</b><small>10:00 · корпус 1, ауд. 304</small></button><button className="student-home__grade-card" onClick={() => onOpen('Оценка · Лабораторная № 3')}><div><span>Оценка</span><SmallArtwork name="laboratory" /></div><strong>8/10</strong><b>Лабораторная № 3</b><small>Базы данных · 21 дек.</small></button></div>}
    {destination === 'attendance' && <div className="student-home__attendance-card"><CheckCircle2 size={26} /><span><b>Отметка по паре «Базы данных»</b><small>23 декабря · 10:10–11:40 · на проверке преподавателем</small></span><button onClick={onSchedule}>К расписанию <ArrowRight size={15} /></button></div>}
  </section>;
}

type QrState = 'scan' | 'claimed' | 'expired' | 'camera-blocked';

function QrExperience({ state, onStateChange, onClose, onOpenAttendance, onOpenSchedule }: {
  state: QrState;
  onStateChange: (state: QrState) => void;
  onClose: () => void;
  onOpenAttendance: () => void;
  onOpenSchedule: () => void;
}) {
  const isScanning = state === 'scan';
  const resultCopy = {
    claimed: {
      badge: 'На проверке',
      title: 'Отметка отправлена',
      description: 'Преподаватель подтвердит ваше присутствие. Статус можно посмотреть в разделе «Посещаемость».',
      icon: <CheckCircle2 size={26} />,
    },
    expired: {
      badge: 'QR-код просрочен',
      title: 'Не удалось отметиться',
      description: 'Попросите преподавателя показать новый QR-код и повторите сканирование.',
      icon: <TriangleAlert size={26} />,
    },
    'camera-blocked': {
      badge: 'Требуется разрешение',
      title: 'Нет доступа к камере',
      description: 'Разрешите доступ к камере в настройках мессенджера или устройства, затем попробуйте снова.',
      icon: <TriangleAlert size={26} />,
    },
  } as const;

  return <div className="student-qr__backdrop">
    <section className={`student-qr${isScanning ? ' is-scanning' : ' is-result'}`} role="dialog" aria-modal="true" aria-labelledby="student-qr-title">
      <header className="student-qr__header">
        <button className="student-qr__back" aria-label="Назад к расписанию" onClick={onClose}><ArrowLeft size={20} /></button>
        <h1 id="student-qr-title">QR-перекличка</h1>
        <button className="student-qr__close" onClick={onClose}>Закрыть</button>
      </header>
      {isScanning ? <div className="student-qr__content">
        <section className="student-qr__session">
          <span className="student-qr__badge is-success">Перекличка открыта</span>
          <div className="student-qr__session-course"><span><b>Базы данных</b><small>Открыта до 11:40</small></span><SmallArtwork name="database" /></div>
        </section>
        <button className="student-qr__viewfinder" aria-label="Считать QR-код (демо): отметить посещаемость" onClick={() => onStateChange('claimed')}>
          <span className="student-qr__scan-frame" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="student-qr__scan-copy"><b>Поместите QR-код в рамку</b><small>Нажмите на рамку, чтобы показать результат демо-сканирования</small></span>
        </button>
        <section className="student-qr__instructions"><b>Наведите камеру на QR-код преподавателя</b><p>Код распознаётся автоматически. Если не получается отметиться, обратитесь к преподавателю.</p>
          <div className="student-qr__demo-actions"><button onClick={() => onStateChange('camera-blocked')}>Нет доступа к камере?</button><button onClick={() => onStateChange('expired')}>Показать просроченный QR</button></div>
        </section>
        <p className="student-qr__desktop-hint">Если камера недоступна, откройте UniFlow на телефоне.</p>
      </div> : <div className="student-qr__content">
        <section className={`student-qr__result is-${state}`}>
          <span className={`student-qr__badge is-${state}`}>{resultCopy[state].badge}</span>
          <div className="student-qr__result-copy"><span className="student-qr__result-icon">{resultCopy[state].icon}</span><div><h2>{resultCopy[state].title}</h2><p>{resultCopy[state].description}</p></div></div>
          <div className="student-qr__lesson"><SmallArtwork name="database" /><span><b>Базы данных</b><small>23 декабря · 10:10–11:40</small></span></div>
          <div className="student-qr__result-actions">
            {state === 'claimed' ? <button className="student-qr__primary" onClick={onOpenAttendance}>Моя посещаемость</button> : <button className="student-qr__primary" onClick={() => onStateChange('scan')}>{state === 'expired' ? 'Повторить сканирование' : 'Повторить'}</button>}
            <button className="student-qr__secondary" onClick={onOpenSchedule}>К расписанию</button>
          </div>
        </section>
      </div>}
    </section>
  </div>;
}

type ScheduleEntry = {
  from: string;
  to: string;
  title: string;
  kind: string;
  place: string;
  teacher: string;
  state?: 'current' | 'changed' | 'exam';
};

const weekDays = [
  { short: 'Пн', full: 'Понедельник' },
  { short: 'Вт', full: 'Вторник' },
  { short: 'Ср', full: 'Среда' },
  { short: 'Чт', full: 'Четверг' },
  { short: 'Пт', full: 'Пятница' },
  { short: 'Сб', full: 'Суббота' },
  { short: 'Вс', full: 'Воскресенье' },
];

const weekSlots = ['08:20', '10:10', '12:00', '13:50', '15:40'];
const weekSlotEnds: Record<string, string> = { '08:20': '09:50', '10:10': '11:40', '12:00': '13:30', '13:50': '15:20', '15:40': '17:10' };

const scheduleEntries: Record<number, ScheduleEntry[]> = {
  0: [
    { from: '08:20', to: '09:50', title: 'Базы данных', kind: 'Лекция', place: 'Корпус 1 · 304', teacher: 'Смирнова О. В.' },
    { from: '10:10', to: '11:40', title: 'Английский язык', kind: 'Практика', place: 'Корпус 1 · 312', teacher: 'Соколова Е. А.' },
  ],
  1: [
    { from: '08:20', to: '09:50', title: 'Алгоритмы', kind: 'Практика', place: 'Корпус 2 · 215', teacher: 'Кузнецов Д. С.' },
    { from: '12:00', to: '13:30', title: 'Базы данных', kind: 'Лабораторная', place: 'Корпус 1 · 305', teacher: 'Смирнова О. В.' },
    { from: '15:40', to: '17:10', title: 'Английский язык', kind: 'Практика', place: 'Корпус 1 · 312', teacher: 'Соколова Е. А.' },
  ],
  2: [
    { from: '10:10', to: '11:40', title: 'Базы данных', kind: 'Лекция', place: 'Корпус 1 · 304', teacher: 'Смирнова О. В.', state: 'current' },
    { from: '12:00', to: '13:30', title: 'Английский язык', kind: 'Практика', place: 'Корпус 1 · 312', teacher: 'Соколова Е. А.' },
    { from: '13:50', to: '15:20', title: 'Алгоритмы', kind: 'Лекция', place: 'Корпус 2 · 215', teacher: 'Кузнецов Д. С.', state: 'changed' },
  ],
  3: [
    { from: '08:20', to: '09:50', title: 'Английский язык', kind: 'Практика', place: 'Корпус 1 · 312', teacher: 'Соколова Е. А.' },
    { from: '12:00', to: '13:30', title: 'Алгоритмы', kind: 'Лекция', place: 'Корпус 2 · 215', teacher: 'Кузнецов Д. С.' },
  ],
  4: [
    { from: '10:10', to: '11:40', title: 'Алгоритмы', kind: 'Практика', place: 'Корпус 2 · 215', teacher: 'Кузнецов Д. С.' },
    { from: '13:50', to: '15:20', title: 'Базы данных', kind: 'Лабораторная', place: 'Корпус 1 · 305', teacher: 'Смирнова О. В.' },
  ],
  5: [
    { from: '10:10', to: '11:40', title: 'Базы данных', kind: 'Экзамен', place: 'Корпус 1 · 304', teacher: 'Комиссия', state: 'exam' },
  ],
  6: [],
};

function ScheduleDestination({ mode, onModeChange, week, onWeekChange, day, onDayChange, onOpen, onStartQr }: {
  mode: 'day' | 'week';
  onModeChange: (mode: 'day' | 'week') => void;
  week: number;
  onWeekChange: (week: number) => void;
  day: number;
  onDayChange: (day: number) => void;
  onOpen: (title: string) => void;
  onStartQr: () => void;
}) {
  const start = new Date(2026, 11, 21 + week * 7);
  const end = new Date(2026, 11, 27 + week * 7);
  const formatRange = `${start.getDate()}–${end.getDate()} ${end.toLocaleDateString('ru-RU', { month: 'long' })}`;
  const selectedDate = new Date(2026, 11, 21 + week * 7 + day);
  const selectedLabel = `${weekDays[day].full}, ${selectedDate.getDate()} ${selectedDate.toLocaleDateString('ru-RU', { month: 'long' })}`;
  const selectedEntries = scheduleEntries[day];
  const goToday = () => { onWeekChange(0); onDayChange(2); };

  const renderEntry = (entry: ScheduleEntry, compact = false) => (
    <button className={`student-schedule__event${entry.state ? ` is-${entry.state}` : ''}${compact ? ' is-compact' : ''}`} key={`${entry.from}-${entry.title}`} onClick={() => onOpen(entry.title)}>
      <span className="student-schedule__event-title">{entry.title}</span>
      <span className="student-schedule__event-kind">{entry.kind}{entry.state === 'changed' && <b> · Изменена аудитория</b>}</span>
      <span className="student-schedule__event-place">{entry.place}</span>
      {!compact && <span className="student-schedule__event-teacher">{entry.teacher}</span>}
    </button>
  );

  return <div className="student-schedule">
    <div className="student-schedule__controls">
      <div className="student-schedule__view-heading"><h1>Расписание</h1><div className="student-schedule__view-switch" role="group" aria-label="Представление расписания">
        <button className={mode === 'day' ? 'is-selected' : ''} aria-pressed={mode === 'day'} onClick={() => onModeChange('day')}>День</button>
        <button className={mode === 'week' ? 'is-selected' : ''} aria-pressed={mode === 'week'} onClick={() => onModeChange('week')}>Неделя</button>
      </div></div>
      <div className="student-schedule__period">
        <button aria-label="Предыдущая неделя" onClick={() => onWeekChange(week - 1)}><ArrowLeft size={18} /></button>
        <button aria-label="Следующая неделя" onClick={() => onWeekChange(week + 1)}><ArrowRight size={18} /></button>
        <span><CalendarDays size={18} /> {formatRange}</span>
        <button className="student-schedule__today" onClick={goToday}>Сегодня</button>
      </div>
    </div>

    <section className={`student-schedule__week-view${mode === 'week' ? ' is-visible' : ''}`} aria-label="Расписание на неделю">
      <div className="student-schedule__week-scroll">
        <div className="student-schedule__week-grid">
          <div className="student-schedule__week-header">
            <span className="student-schedule__time-heading">Время</span>
            {weekDays.map((item, index) => <button key={item.short} className={index === day ? 'is-selected' : ''} onClick={() => { onDayChange(index); onModeChange('day'); }}><small>{item.short}</small><b>{new Date(2026, 11, 21 + week * 7 + index).getDate()}</b></button>)}
          </div>
          {weekSlots.map((slot) => <div className="student-schedule__week-row" key={slot}>
            <span className="student-schedule__slot-time">{slot}<small>{weekSlotEnds[slot]}</small></span>
            {weekDays.map((_, dayIndex) => {
              const entry = scheduleEntries[dayIndex].find((lesson) => lesson.from === slot);
              return <div className={dayIndex === day ? 'student-schedule__week-cell is-today' : 'student-schedule__week-cell'} key={`${slot}-${dayIndex}`}>{entry && renderEntry(entry, true)}</div>;
            })}
          </div>)}
        </div>
      </div>
    </section>

    <section className={`student-schedule__day-view${mode === 'day' ? ' is-visible' : ''}`} aria-label="Расписание на день">
      <div className="student-schedule__calendar-card">
        <div className="student-schedule__days">
          {weekDays.map((item, index) => <button key={item.short} className={`${index === day ? 'is-selected' : ''}${scheduleEntries[index].length ? ' has-lessons' : ''}`} onClick={() => onDayChange(index)}><span>{item.short}</span><b>{new Date(2026, 11, 21 + week * 7 + index).getDate()}</b></button>)}
        </div>
      </div>
      <section className="student-schedule__day-list">
        <header><h2>{selectedLabel}</h2><span>{selectedEntries.length} {selectedEntries.length === 1 ? 'пара' : selectedEntries.length < 5 ? 'пары' : 'пар'}</span></header>
        {selectedEntries.length ? selectedEntries.map((entry) => <article className={`student-schedule__lesson${entry.state ? ` is-${entry.state}` : ''}`} key={`${entry.from}-${entry.title}`}>
          <div className="student-schedule__lesson-time"><b>{entry.from}</b><span>{entry.to}</span></div>
          <i />
          <div className="student-schedule__lesson-info"><h3>{entry.title}</h3><p>{entry.kind} · {entry.teacher}</p><span>{entry.place}</span>{entry.state === 'changed' && <small className="student-schedule__change-tag">Аудитория изменена</small>}</div>
          {entry.state === 'current' && <div className="student-schedule__qr-actions"><span>Идёт сейчас</span><button onClick={onStartQr}>Отметиться <ChevronRight size={15} /></button></div>}
          {entry.state !== 'current' && <button className="student-schedule__lesson-open" aria-label={`Подробнее: ${entry.title}`} onClick={() => onOpen(entry.title)}><ChevronRight size={18} /></button>}
        </article>) : <div className="student-schedule__empty"><CalendarDays size={24} /><b>На этот день занятий нет</b><span>Выберите другой день недели</span></div>}
      </section>
    </section>
  </div>;
}
