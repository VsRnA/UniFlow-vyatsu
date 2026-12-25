import { useMemo, useState } from 'react';
import { Artwork, type ArtworkName, BottomNavigation, Mascot, NavigationAccount, NavigationSidebar, type NavigationLink } from '../../../shared/ui';
import './student-grades.css';

const asset = (name: string) => `/design-system/figma-mobile/${name}.svg`;
const sections: Array<{ label: string; icon: string }> = [
  { label: 'Главная', icon: 'home-2' }, { label: 'Расписание', icon: 'calendar' },
  { label: 'Курсы', icon: 'book' }, { label: 'Задания', icon: 'note' },
  { label: 'Посещаемость', icon: 'clock' }, { label: 'Оценки и экзамены', icon: 'award' },
];
const navItems: NavigationLink[] = sections.map((item) => ({ id: item.label, label: item.label, icon: <img src={asset(item.icon)} alt="" /> }));
const subjects: Array<{ title: string; instructor: string; result: string; artwork: ArtworkName }> = [
  { title: 'Базы данных', instructor: 'Смирнова О. В.', result: 'Проверено 5 из 6', artwork: 'database' },
  { title: 'Английский язык', instructor: 'Соколова Е. А.', result: 'Проверено 3 из 3', artwork: 'english' },
  { title: 'Алгоритмы', instructor: 'Кузнецов Д. С.', result: 'Проверено 2 из 3', artwork: 'algorithms' },
  { title: 'Математика', instructor: 'Иванов М. А.', result: 'Проверено 3 из 3', artwork: 'math' },
  { title: 'Физика', instructor: 'Петрова А. Н.', result: 'Проверено 2 из 2', artwork: 'physics' },
  { title: 'Программирование', instructor: 'Волков И. С.', result: 'Проверено 1 из 2', artwork: 'programming' },
];
const results: Array<{ type: string; score: string; title: string; subject: string; date: string; artwork: ArtworkName }> = [
  { type: 'Лабораторная', score: '8/10', title: 'Лабораторная № 4', subject: 'Базы данных', date: '24 дек.', artwork: 'laboratory' },
  { type: 'Тест', score: '8/10', title: 'Нормализация БД', subject: 'Базы данных', date: '23 дек.', artwork: 'practice' },
  { type: 'Эссе', score: 'Зачётно', title: 'Эссе · IT', subject: 'Английский язык', date: '22 дек.', artwork: 'essay' },
  { type: 'Практика', score: '8/10', title: 'Практическая № 3', subject: 'Алгоритмы', date: '20 дек.', artwork: 'practice' },
];
const exams = [
  { type: 'Экзамен', score: '26 дек.', title: 'Базы данных', subject: '10:00 · корпус 1, ауд. 304', date: '', artwork: 'database' as ArtworkName },
  { type: 'Зачёт', score: '28 дек.', title: 'Английский язык', subject: '12:20 · корпус 2, ауд. 118', date: '', artwork: 'english' as ArtworkName },
  { type: 'Экзамен', score: '12 янв.', title: 'Алгоритмы', subject: '09:00 · корпус 1, ауд. 215', date: '', artwork: 'algorithms' as ArtworkName },
];
const semesters = ['3 семестр · 2026/27', '2 семестр · 2025/26', '1 семестр · 2025/26'];
const destinationFor = (id: string) => ({ Главная: 'home', Расписание: 'schedule', Курсы: 'courses', Задания: 'tasks', Посещаемость: 'attendance', 'Оценки и экзамены': 'grades', 'Мой профиль': 'profile' } as Record<string, string>)[id];

function Search({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <label className="grades-search"><img src={asset('search-normal')} alt="" /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Поиск по UniFlow" /></label>;
}
function HeaderMobile({ onProfile, onAssistant, onNotifications, search, setSearch }: { onProfile: () => void; onAssistant: () => void; onNotifications: () => void; search: string; setSearch: (value: string) => void }) {
  return <header className="grades-mobile-header"><div className="grades-mobile-header__top"><button className="grades-mobile-profile" onClick={onProfile}><img className="grades-avatar" src="/design-system/profile-avatar-reference.png" alt="" /><span className="grades-mobile-header__identity"><strong>Анна</strong><span>ИТ-21 · 24 декабря</span></span></button><button aria-label="ИИ-помощник" onClick={onAssistant}><Mascot size="s" alt="" /></button><button aria-label="Уведомления" onClick={onNotifications}><img src={asset('notification-outline')} alt="" /></button></div><Search value={search} onChange={setSearch} /></header>;
}
function ResultCard({ item, onClick }: { item: (typeof results)[number]; onClick: () => void }) {
  return <button type="button" className="grades-result-card" onClick={onClick}><span className="grades-result-card__type">{item.type}<Artwork name={item.artwork} /></span><strong className={item.score === 'Зачётно' ? 'grades-result-card__credit' : ''}>{item.score}</strong><b>{item.title}</b><small>{item.subject} · {item.date}</small></button>;
}
function SubjectRow({ item, index, onClick }: { item: (typeof subjects)[number]; index: number; onClick: () => void }) {
  return <button className="grades-subject" type="button" onClick={onClick}><Artwork name={item.artwork} /><span className="grades-subject__copy"><b>{item.title}</b><small><span className="grades-subject__instructor">{item.instructor} · </span>{item.result}</small></span>{index === 1 && <span className="grades-credit-tag">Зачтено</span>}{index === 3 && <span className="grades-score-tag">5</span>}{index === 4 && <span className="grades-score-tag">4</span>}<span className="grades-arrow">→</span></button>;
}
function FilterBar({ mobile, tab, setTab, semester, onSemester, onFilters, discipline, setDiscipline, status, setStatus }: { mobile: boolean; tab: string; setTab: (tab: string) => void; semester: string; onSemester: () => void; onFilters: () => void; discipline: string; setDiscipline: (value: string) => void; status: string; setStatus: (value: string) => void }) {
  return <section className={`grades-filters ${mobile ? 'grades-filters--mobile' : ''}`}>{mobile && <h1>Оценки и экзамены</h1>}<div className="grades-tabs"><button className={tab === 'Оценки' ? 'is-selected' : ''} aria-pressed={tab === 'Оценки'} onClick={() => setTab('Оценки')}>Оценки</button><button className={tab === 'Экзамены' ? 'is-selected' : ''} aria-pressed={tab === 'Экзамены'} onClick={() => setTab('Экзамены')}>Экзамены</button></div><button className="grades-semester" onClick={onSemester}><span>{mobile ? semester.split(' · ')[0] : semester}</span><b>⌄</b></button>{mobile ? <button className="grades-filter-button" onClick={onFilters}><img src={asset('setting-2')} alt="" />Фильтры</button> : <><select className="grades-filter-button" aria-label="Дисциплина" value={discipline} onChange={(event) => setDiscipline(event.target.value)}><option>Все дисциплины</option>{subjects.map((item) => <option key={item.title}>{item.title}</option>)}</select><select className="grades-filter-button" aria-label="Статус" value={status} onChange={(event) => setStatus(event.target.value)}><option>Все статусы</option><option>Проверено</option><option>Ожидает проверки</option></select></>}</section>;
}
function MobileNav({ onNavigate }: { onNavigate: (destination: string) => void }) {
  const icons = ['home-2', 'calendar', 'book', 'note', 'more-square'];
  return <BottomNavigation items={['Главная', 'Расписание', 'Учёба', 'Задания', 'Ещё'].map((label, i) => ({ id: label, label, icon: <img src={asset(icons[i])} alt="" /> }))} selectedId="Ещё" onSelect={(id) => onNavigate(({ Главная: 'home', Расписание: 'schedule', Учёба: 'courses', Задания: 'tasks', Ещё: 'profile' } as Record<string, string>)[id] ?? id)} className="grades-mobile-nav" />;
}
export default function StudentGrades({ onNavigate = () => undefined, onOpenSubject = () => undefined }: { onNavigate?: (destination: string) => void; onOpenSubject?: (subject: string) => void }) {
  const [tab, setTab] = useState('Оценки');
  const [semester, setSemester] = useState(semesters[0]);
  const [semesterOpen, setSemesterOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [discipline, setDiscipline] = useState('Все дисциплины');
  const [status, setStatus] = useState('Все статусы');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<(typeof results)[number] | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantQuestion, setAssistantQuestion] = useState('');
  const [assistantReply, setAssistantReply] = useState('');
  const [infoTitle, setInfoTitle] = useState('');
  const groups = [{ title: 'Учёба', items: navItems.slice(0, 6) }, { title: 'Университет', items: [{ id: 'Обращения', label: 'Обращения', icon: <img src={asset('message-question')} alt="" /> }, { id: 'Помощь и FAQ', label: 'Помощь и FAQ', icon: <img src={asset('info-circle')} alt="" /> }] }];
  const shownResults = useMemo(() => {
    const source = tab === 'Оценки' ? results : exams;
    if (status === 'Ожидает проверки') return [];
    return source.filter((item) => (discipline === 'Все дисциплины' || item.subject === discipline || item.title === discipline) && `${item.type} ${item.title} ${item.subject}`.toLocaleLowerCase('ru').includes(search.toLocaleLowerCase('ru')));
  }, [discipline, search, status, tab]);
  const showSubjects = subjects.filter((item) => (discipline === 'Все дисциплины' || item.title === discipline) && item.title.toLocaleLowerCase('ru').includes(search.toLocaleLowerCase('ru')));
  const openDetail = (item: (typeof results)[number]) => setDetail(item);
  const openFilters = () => setFiltersOpen(true);
  const filters = (mobile: boolean) => <FilterBar mobile={mobile} tab={tab} setTab={setTab} semester={semester} onSemester={() => setSemesterOpen((value) => !value)} onFilters={openFilters} discipline={discipline} setDiscipline={setDiscipline} status={status} setStatus={setStatus} />;
  const resultPanel = () => <section className="grades-panel grades-recent"><h2>{tab === 'Оценки' ? 'Последние результаты' : 'Ближайшие экзамены'}{tab === 'Экзамены' && <span>{shownResults.length}</span>}</h2><div className="grades-result-list">{shownResults.map((item) => <ResultCard key={item.title} item={item} onClick={() => openDetail(item)} />)}{shownResults.length === 0 && <p className="grades-empty">Ничего не найдено</p>}</div></section>;
  const subjectPanel = (mobile: boolean) => <section className="grades-panel grades-disciplines"><h2>{mobile ? 'Дисциплины' : 'Результаты по дисциплинам'} <span>{showSubjects.length}</span></h2><div>{showSubjects.map((item) => <SubjectRow key={item.title} item={item} index={subjects.indexOf(item)} onClick={() => onOpenSubject(item.title)} />)}{showSubjects.length === 0 && <p className="grades-empty">Нет дисциплин по выбранному фильтру</p>}</div></section>;
  const selectSidebar = (id: string) => {
    const destination = destinationFor(id);
    if (destination) onNavigate(destination);
    else setInfoTitle(id);
  };
  return <div className="student-grades"><div className="grades-layout"><NavigationSidebar role="Student" groups={groups} selectedId="Оценки и экзамены" onSelect={selectSidebar} account={<NavigationAccount name="Мой профиль" role="Student" icon={<img src={asset('home-2')} alt="" />} trailing={<span>•••</span>} onClick={() => onNavigate('profile')} />} className="grades-sidebar" /><main className="grades-main"><header className="grades-desktop-header"><h1>Оценки и экзамены</h1><Search value={search} onChange={setSearch} /><button className="grades-assistant" onClick={() => setAssistantOpen(true)}><Mascot size="s" alt="" />ИИ-помощник</button><button className="grades-bell" aria-label="Уведомления" onClick={() => onNavigate('profile')}><img src={asset('notification-outline')} alt="" /></button><button className="grades-profile" onClick={() => onNavigate('profile')}><img src="/design-system/profile-avatar-reference.png" alt="" /><span><b>Анна</b><small>Студент · ИТ-21</small></span></button></header><HeaderMobile onProfile={() => onNavigate('profile')} onAssistant={() => setAssistantOpen(true)} onNotifications={() => onNavigate('profile')} search={search} setSearch={setSearch} /><div className="grades-content">{filters(false)}{resultPanel()}{subjectPanel(false)}</div></main></div><MobileNav onNavigate={onNavigate} /><div className="grades-mobile-stack">{filters(true)}{resultPanel()}{subjectPanel(true)}</div>
    {semesterOpen && <div className="grades-popover-backdrop" onClick={() => setSemesterOpen(false)}><section className="grades-popover" role="dialog" aria-modal="true" aria-label="Выбор семестра" onClick={(event) => event.stopPropagation()}><header><h2>Семестр</h2><button aria-label="Закрыть" onClick={() => setSemesterOpen(false)}>×</button></header>{semesters.map((item) => <button key={item} className={item === semester ? 'is-selected' : ''} onClick={() => { setSemester(item); setSemesterOpen(false); }}>{item}<span>{item === semester ? '✓' : ''}</span></button>)}</section></div>}
    {filtersOpen && <div className="grades-popover-backdrop" onClick={() => setFiltersOpen(false)}><section className="grades-popover grades-filter-sheet" role="dialog" aria-modal="true" aria-label="Фильтры оценок" onClick={(event) => event.stopPropagation()}><header><h2>Фильтры</h2><button aria-label="Закрыть" onClick={() => setFiltersOpen(false)}>×</button></header><label>Дисциплина<select value={discipline} onChange={(event) => setDiscipline(event.target.value)}><option>Все дисциплины</option>{subjects.map((item) => <option key={item.title}>{item.title}</option>)}</select></label><label>Статус<select value={status} onChange={(event) => setStatus(event.target.value)}><option>Все статусы</option><option>Проверено</option><option>Ожидает проверки</option></select></label><div className="grades-filter-actions"><button onClick={() => { setDiscipline('Все дисциплины'); setStatus('Все статусы'); }}>Сбросить</button><button onClick={() => setFiltersOpen(false)}>Показать результаты</button></div></section></div>}
    {detail && <div className="grades-popover-backdrop" onClick={() => setDetail(null)}><section className="grades-popover grades-detail" role="dialog" aria-modal="true" aria-label="Подробности результата" onClick={(event) => event.stopPropagation()}><header><h2>{detail.title}</h2><button aria-label="Закрыть" onClick={() => setDetail(null)}>×</button></header><div className="grades-detail-score"><Artwork name={detail.artwork} /><strong>{detail.score}</strong></div><p>{detail.subject}</p><small>{detail.type}{detail.date ? ` · ${detail.date}` : ''}</small><button className="grades-detail-action" onClick={() => { setDetail(null); onNavigate(tab === 'Оценки' ? 'tasks' : 'schedule'); }}>{tab === 'Оценки' ? 'Открыть задание →' : 'К расписанию →'}</button></section></div>}
    {assistantOpen && <div className="grades-popover-backdrop" onClick={() => setAssistantOpen(false)}><section className="grades-popover grades-assistant-dialog" role="dialog" aria-modal="true" aria-label="ИИ-помощник" onClick={(event) => event.stopPropagation()}><header><h2>ИИ-помощник</h2><button aria-label="Закрыть" onClick={() => setAssistantOpen(false)}>×</button></header><p>Задайте вопрос по учёбе. Помощник подготовит ответ в следующей версии.</p>{assistantReply && <p className="grades-assistant-reply">{assistantReply}</p>}<form onSubmit={(event) => { event.preventDefault(); if (assistantQuestion.trim()) { setAssistantReply(`Вопрос принят: «${assistantQuestion.trim()}»`); setAssistantQuestion(''); } }}><input value={assistantQuestion} onChange={(event) => setAssistantQuestion(event.target.value)} placeholder="Напишите вопрос по учёбе" /><button disabled={!assistantQuestion.trim()}>Отправить</button></form></section></div>}
    {infoTitle && <div className="grades-popover-backdrop" onClick={() => setInfoTitle('')}><section className="grades-popover" role="dialog" aria-modal="true" aria-label={infoTitle} onClick={(event) => event.stopPropagation()}><header><h2>{infoTitle}</h2><button aria-label="Закрыть" onClick={() => setInfoTitle('')}>×</button></header><p>Раздел «{infoTitle}» откроется здесь.</p><button className="grades-detail-action" onClick={() => setInfoTitle('')}>Понятно</button></section></div>}
  </div>;
}
