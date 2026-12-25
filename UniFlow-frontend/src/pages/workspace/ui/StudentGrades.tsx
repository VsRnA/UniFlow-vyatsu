import { StudentAssistant } from './StudentAssistant';
import { useState } from 'react';
import {
  Artwork,
  type ArtworkName,
  BottomNavigation,
  Mascot,
  NavigationAccount,
  NavigationSidebar,
  type NavigationLink,
} from '../../../shared/ui';
import './student-grades.css';

import { GradeArt, GradeFilters, SubjectResults, gradeAsset as asset } from './GradeBook';
import { semesters, subjectRows, type Subject } from '../model/grades';
const sections: Array<{ label: string; icon: string }> = [
  { label: 'Главная', icon: 'SideHome2' },
  { label: 'Расписание', icon: 'SideCalendar' },
  { label: 'Курсы', icon: 'SideBook' },
  { label: 'Задания', icon: 'SideNote' },
  { label: 'Посещаемость', icon: 'SideClock' },
  { label: 'Оценки и экзамены', icon: 'SideAward' },
];
const navItems: NavigationLink[] = sections.map((item) => ({
  id: item.label,
  label: item.label,
  icon: <img src={asset(item.icon)} alt="" />,
}));
const results: Array<{
  type: string;
  score: string;
  title: string;
  subject: string;
  date: string;
  artwork: 'laboratory' | 'practice' | 'essay';
}> = [
  {
    type: 'Лабораторная',
    score: '8/10',
    title: 'Лабораторная № 4',
    subject: 'Базы данных',
    date: '24 дек.',
    artwork: 'laboratory',
  },
  {
    type: 'Тест',
    score: '8/10',
    title: 'Нормализация БД',
    subject: 'Базы данных',
    date: '23 дек.',
    artwork: 'practice',
  },
  {
    type: 'Эссе',
    score: 'Зачтено',
    title: 'Эссе · IT',
    subject: 'Английский язык',
    date: '22 дек.',
    artwork: 'essay',
  },
  {
    type: 'Практика',
    score: '8/10',
    title: 'Практическая № 3',
    subject: 'Алгоритмы',
    date: '20 дек.',
    artwork: 'practice',
  },
];
const exams = [
  {
    type: 'Экзамен',
    score: '26 дек.',
    title: 'Базы данных',
    subject: '10:00 · корпус 1, ауд. 304',
    date: '',
    artwork: 'database' as ArtworkName,
  },
  {
    type: 'Зачёт',
    score: '28 дек.',
    title: 'Английский язык',
    subject: '12:20 · корпус 2, ауд. 118',
    date: '',
    artwork: 'english' as ArtworkName,
  },
  {
    type: 'Экзамен',
    score: '12 янв.',
    title: 'Алгоритмы',
    subject: '09:00 · корпус 1, ауд. 215',
    date: '',
    artwork: 'algorithms' as ArtworkName,
  },
];
const destinationFor = (id: string) =>
  (
    ({
      Главная: 'home',
      Расписание: 'schedule',
      Курсы: 'courses',
      Задания: 'tasks',
      Посещаемость: 'attendance',
      'Оценки и экзамены': 'grades',
      'Мой профиль': 'profile',
    }) as Record<string, string>
  )[id];

function Search({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="grades-search">
      <img src={asset('SearchNormal')} alt="" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Поиск по UniFlow"
      />
    </label>
  );
}
function HeaderMobile({
  onProfile,
  onAssistant,
  onNotifications,
  search,
  setSearch,
}: {
  onProfile: () => void;
  onAssistant: () => void;
  onNotifications: () => void;
  search: string;
  setSearch: (value: string) => void;
}) {
  return (
    <header className="grades-mobile-header">
      <div className="grades-mobile-header__top">
        <button className="grades-mobile-profile" onClick={onProfile}>
          <img className="grades-avatar" src="/design-system/profile-avatar-reference.png" alt="" />
          <span className="grades-mobile-header__identity">
            <strong>Анна</strong>
            <span>ИТ-21 · 24 декабря</span>
          </span>
        </button>
        <button aria-label="ИИ-помощник" onClick={onAssistant}>
          <Mascot size="s" alt="" />
        </button>
        <button aria-label="Уведомления" onClick={onNotifications}>
          <img src={asset('Notification')} alt="" />
        </button>
      </div>
      <Search value={search} onChange={setSearch} />
    </header>
  );
}
function ResultCard({ item, onClick }: { item: (typeof results)[number]; onClick: () => void }) {
  return (
    <button type="button" className="grades-result-card" onClick={onClick}>
      <span className="grades-result-card__type">
        {item.type}
        <GradeArt name={item.artwork} />
      </span>
      <strong className={item.score === 'Зачтено' ? 'grades-result-card__credit' : ''}>{item.score}</strong>
      <b>{item.title}</b>
      <small>
        {item.subject} · {item.date}
      </small>
    </button>
  );
}
function SessionRow({
  start,
  end,
  title,
  detail,
  place,
  artwork,
  onClick,
}: {
  start: string;
  end: string;
  title: string;
  detail: string;
  place: string;
  artwork: ArtworkName;
  onClick: () => void;
}) {
  return (
    <button className="grades-session-row" type="button" onClick={onClick}>
      <span className="grades-session-row__time">
        <b>{start}</b>
        <small>{end}</small>
      </span>
      <i />
      <span className="grades-session-row__copy">
        <b>{title}</b>
        <small>{detail}</small>
        <span>{place}</span>
      </span>
      <Artwork name={artwork} />
    </button>
  );
}
function MobileNav({ onNavigate }: { onNavigate: (destination: string) => void }) {
  const icons = ['Home2', 'Calendar', 'Book', 'Note', 'MoreSquare'];
  return (
    <BottomNavigation
      items={['Главная', 'Расписание', 'Учёба', 'Задания', 'Ещё'].map((label, i) => ({
        id: label,
        label,
        icon: <img src={asset(icons[i])} alt="" />,
      }))}
      selectedId="Ещё"
      onSelect={(id) =>
        onNavigate(
          (
            {
              Главная: 'home',
              Расписание: 'schedule',
              Учёба: 'courses',
              Задания: 'tasks',
              Ещё: 'profile',
            } as Record<string, string>
          )[id] ?? id,
        )
      }
      className="grades-mobile-nav"
    />
  );
}
export default function StudentGrades({
  initialTab,
  onSettings,
  onNotifications,
  onNavigate = () => undefined,
  onOpenSubject = () => undefined,
}: {
  initialTab: string;
  onSettings: () => void;
  onNotifications: () => void;
  onNavigate?: (destination: string) => void;
  onOpenSubject?: (subject: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [semester, setSemester] = useState(semesters[0]);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [discipline, setDiscipline] = useState('Все дисциплины');
  const [status, setStatus] = useState('Все статусы');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<(typeof results)[number] | (typeof exams)[number] | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [infoTitle, setInfoTitle] = useState('');
  const groups = [
    { title: 'Учёба', items: navItems.slice(0, 6) },
    {
      title: 'Университет',
      items: [
        { id: 'Обращения', label: 'Обращения', icon: <img src={asset('SideMessageQuestion')} alt="" /> },
        { id: 'Помощь и FAQ', label: 'Помощь и FAQ', icon: <img src={asset('SideInfoCircle')} alt="" /> },
      ],
    },
  ];
  const matches = (value: string) => value.toLowerCase().includes(search.trim().toLowerCase());
  const shownResults = results.filter(
    (item) =>
      (discipline === 'Все дисциплины' || item.subject === discipline) &&
      matches([item.type, item.subject, item.title].join(' ')),
  );
  const rows = subjectRows(semester, status).filter(
    ({ item }) => (discipline === 'Все дисциплины' || item.title === discipline) && matches(item.title),
  );
  const openDetail = setDetail;
  const filters = (mobile: boolean) => (
    <GradeFilters
      {...{ mobile, tab, setTab, semester, setSemester, discipline, setDiscipline, status, setStatus }}
    />
  );
  const resultPanel = (mobile: boolean) =>
    tab === 'Экзамены' ? (
      <>
        <div className="grades-exam-columns">
          <div className="grades-exam-main">
            <section className="grades-panel grades-session">
              <h2>
                Расписание сессии <span>4</span>
              </h2>
              <p className="grades-session__date">25 декабря, пятница</p>
              <SessionRow
                start="12:00"
                end="13:00"
                title="Базы данных"
                detail="Консультация · Смирнова О. В."
                place="Корпус 1 · ауд. 304"
                artwork="database"
                onClick={() => openDetail(exams[0])}
              />
              <div className="grades-session__divider" />
              <p className="grades-session__date">26 декабря, суббота</p>
              <SessionRow
                start="10:00"
                end="11:30"
                title="Базы данных"
                detail="Экзамен · Смирнова О. В."
                place="Корпус 1 · ауд. 304"
                artwork="database"
                onClick={() => openDetail(exams[0])}
              />
              <div className="grades-session__divider" />
              <p className="grades-session__date">28 декабря, понедельник</p>
              <SessionRow
                start="12:00"
                end="13:30"
                title="Алгоритмы"
                detail="Экзамен · Кузнецов Д. С."
                place="Корпус 2 · ауд. 215"
                artwork="algorithms"
                onClick={() => openDetail(exams[2])}
              />
              <div className="grades-session__divider" />
              <p className="grades-session__date">30 декабря, среда</p>
              <SessionRow
                start="09:00"
                end="10:30"
                title="Программирование"
                detail="Экзамен · Волков И. С."
                place="Корпус 1 · ауд. 312"
                artwork="programming"
                onClick={() => onOpenSubject('Программирование')}
              />
            </section>
            <section className="grades-panel grades-completed">
              <h2>
                Завершённые <span>3</span>
              </h2>
              {[
                {
                  title: 'Английский язык',
                  sub: 'Зачёт · 23 дек.',
                  artwork: 'english' as ArtworkName,
                  result: 'Зачтено',
                },
                {
                  title: 'Математика',
                  sub: 'Экзамен · 22 дек.',
                  artwork: 'math' as ArtworkName,
                  result: '5',
                },
                { title: 'Физика', sub: 'Экзамен · 21 дек.', artwork: 'physics' as ArtworkName, result: '4' },
              ].map((item) => (
                <div className="grades-completed-row" key={item.title}>
                  <Artwork name={item.artwork} />
                  <span>
                    <b>{item.title}</b>
                    <small>{item.sub}</small>
                  </span>
                  <i>{item.result}</i>
                  <b className="grades-completed-row__arrow">→</b>
                </div>
              ))}
            </section>
          </div>
          <aside className="grades-exam-aside">
            <section className="grades-panel grades-upcoming">
              <button className="grades-upcoming__feature" type="button" onClick={() => openDetail(exams[0])}>
                <span className="grades-upcoming__eyebrow">
                  Ближайший экзамен
                  <Artwork name="exam" />
                </span>
                <strong className="grades-upcoming__date">26 дек.</strong>
                <b className="grades-upcoming__subject">Базы данных</b>
                <small>10:00 · корпус 1, ауд. 304</small>
              </button>
              <button
                className="grades-upcoming__action"
                type="button"
                onClick={() => onOpenSubject('Базы данных')}
              >
                К подготовке
              </button>
            </section>
          </aside>
        </div>
      </>
    ) : (
      <>
        {semester === semesters[0] &&
          ['Все статусы', 'Проверено'].includes(status) &&
          shownResults.length > 0 && (
            <section className="grades-panel grades-recent">
              <h2>Последние результаты</h2>
              <div className="grades-result-list">
                {shownResults.map((item) => (
                  <ResultCard key={item.title} item={item} onClick={() => openDetail(item)} />
                ))}
              </div>
            </section>
          )}
        <section className="grades-panel grades-disciplines">
          <h2>
            {mobile ? 'Дисциплины' : 'Результаты по дисциплинам'}
            <span>{rows.length}</span>
          </h2>
          {rows.map(({ item, score, result, archived }) => (
            <button
              key={item.title}
              disabled={archived}
              className="grades-subject"
              onClick={() => {
                setSubject(item);
                window.scrollTo(0, 0);
              }}
            >
              <span className="grade-thumbnail">
                <GradeArt name={item.artwork} />
              </span>
              <span className="grades-subject__copy">
                <b>{item.title}</b>
                <small>
                  {!mobile && item.instructor + ' · '}
                  {result}
                </small>
              </span>
              {score && <span className="grades-credit-tag">{score}</span>}
              {!archived && <span className="grades-arrow">→</span>}
            </button>
          ))}
          {!rows.length && <p className="grades-empty">Нет дисциплин по выбранному фильтру</p>}
        </section>
      </>
    );
  const selectSidebar = (id: string) => {
    setSubject(null);
    const destination = destinationFor(id);
    if (destination) onNavigate(destination);
    else setInfoTitle(id);
  };
  return (
    <div className="student-grades">
      <div className="grades-layout">
        <NavigationSidebar
          role="Student"
          groups={groups}
          selectedId="Оценки и экзамены"
          onSelect={selectSidebar}
          account={
            <>
              <button className="grade-settings" onClick={onSettings}>
                <img src={asset('SideSetting2')} alt="" />
                Настройки
              </button>
              <NavigationAccount
                name="Мой профиль"
                role="Student"
                icon={<img src={asset('SideProfile')} alt="" />}
                trailing={<img src={asset('SideMore')} alt="" />}
                onClick={() => onNavigate('profile')}
              />
            </>
          }
          className="grades-sidebar"
        />
        <main className="grades-main">
          {subject ? (
            <SubjectResults subject={subject} onBack={() => setSubject(null)} />
          ) : (
            <>
              <header className="grades-desktop-header">
                <h1>Оценки и экзамены</h1>
                <Search value={search} onChange={setSearch} />
                <button className="grades-assistant" onClick={() => setAssistantOpen(true)}>
                  <Mascot size="s" alt="" />
                  ИИ-помощник
                </button>
                <button className="grades-bell" aria-label="Уведомления" onClick={onNotifications}>
                  <img src={asset('SideNotification')} alt="" />
                </button>
                <button className="grades-profile" onClick={() => onNavigate('profile')}>
                  <img src="/design-system/profile-avatar-reference.png" alt="" />
                  <span>
                    <b>Анна</b>
                    <small>Студент · ИТ-21</small>
                  </span>
                </button>
              </header>
              <HeaderMobile
                onProfile={() => onNavigate('profile')}
                onAssistant={() => setAssistantOpen(true)}
                onNotifications={onNotifications}
                search={search}
                setSearch={setSearch}
              />
              <div className="grades-content">
                {filters(false)}
                {resultPanel(false)}
              </div>
            </>
          )}
        </main>
      </div>
      <MobileNav onNavigate={onNavigate} />
      {!subject && (
        <div className={`grades-mobile-stack ${tab === 'Экзамены' ? 'grades-mobile-stack--exams' : ''}`}>
          {filters(true)}
          {resultPanel(true)}
        </div>
      )}
      {detail && (
        <div className="grades-popover-backdrop" onClick={() => setDetail(null)}>
          <section
            className="grades-popover grades-detail"
            role="dialog"
            aria-modal="true"
            aria-label="Подробности результата"
            onClick={(event) => event.stopPropagation()}
          >
            <header>
              <h2>{detail.title}</h2>
              <button aria-label="Закрыть" onClick={() => setDetail(null)}>
                ×
              </button>
            </header>
            <div className="grades-detail-score">
              <Artwork name={detail.artwork} />
              <strong>{detail.score}</strong>
            </div>
            <p>{detail.subject}</p>
            <small>
              {detail.type}
              {detail.date ? ` · ${detail.date}` : ''}
            </small>
            <button
              className="grades-detail-action"
              onClick={() => {
                setDetail(null);
                onNavigate(tab === 'Оценки' ? 'tasks' : 'schedule');
              }}
            >
              {tab === 'Оценки' ? 'Открыть задание →' : 'К расписанию →'}
            </button>
          </section>
        </div>
      )}
      {assistantOpen && (
        <StudentAssistant
          mobile={matchMedia('(max-width: 600px)').matches}
          onClose={() => setAssistantOpen(false)}
        />
      )}
      {infoTitle && (
        <div className="grades-popover-backdrop" onClick={() => setInfoTitle('')}>
          <section
            className="grades-popover"
            role="dialog"
            aria-modal="true"
            aria-label={infoTitle}
            onClick={(event) => event.stopPropagation()}
          >
            <header>
              <h2>{infoTitle}</h2>
              <button aria-label="Закрыть" onClick={() => setInfoTitle('')}>
                ×
              </button>
            </header>
            <p>Раздел «{infoTitle}» откроется здесь.</p>
            <button className="grades-detail-action" onClick={() => setInfoTitle('')}>
              Понятно
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
