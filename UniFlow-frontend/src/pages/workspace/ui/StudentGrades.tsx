import { useState } from 'react';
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
function Search() { return <label className="grades-search"><img src={asset('search-normal')} alt="" /><input placeholder="Поиск по UniFlow" /></label>; }
function HeaderMobile() { return <header className="grades-mobile-header"><div className="grades-mobile-header__top"><img className="grades-avatar" src="/design-system/profile-avatar-reference.png" alt="" /><div className="grades-mobile-header__identity"><strong>Анна</strong><span>ИТ-21 · 24 декабря</span></div><Mascot size="s" alt="" /><button aria-label="Уведомления"><img src={asset('notification-outline')} alt="" /></button></div><Search /></header>; }
function ResultCard({ item }: { item: typeof results[number] }) { return <article className="grades-result-card"><div className="grades-result-card__type">{item.type}<Artwork name={item.artwork} /></div><strong className={item.score === 'Зачётно' ? 'grades-result-card__credit' : ''}>{item.score}</strong><b>{item.title}</b><small>{item.subject} · {item.date}</small></article>; }
function SubjectRow({ item, index }: { item: typeof subjects[number]; index: number }) { return <button className="grades-subject" type="button"><Artwork name={item.artwork} /><span className="grades-subject__copy"><b>{item.title}</b><small><span className="grades-subject__instructor">{item.instructor} · </span>{item.result}</small></span>{index === 1 && <span className="grades-credit-tag">Зачтено</span>}{index === 3 && <span className="grades-score-tag">5</span>}{index === 4 && <span className="grades-score-tag">4</span>}<span className="grades-arrow">→</span></button>; }
function FilterBar({ mobile, tab, setTab }: { mobile: boolean; tab: string; setTab: (tab: string) => void }) { return <section className={`grades-filters ${mobile ? 'grades-filters--mobile' : ''}`}>{mobile && <h1>Оценки и экзамены</h1>}<div className="grades-tabs"><button className={tab === 'Оценки' ? 'is-selected' : ''} onClick={() => setTab('Оценки')}>Оценки</button><button className={tab === 'Экзамены' ? 'is-selected' : ''} onClick={() => setTab('Экзамены')}>Экзамены</button></div><button className="grades-semester"><span>3 семестр{!mobile && ' · 2026/27'}</span><b>⌄</b></button>{mobile ? <button className="grades-filter-button"><img src={asset('setting-2')} alt="" />Фильтры</button> : <><button className="grades-filter-button">Все дисциплины <b>⌄</b></button><button className="grades-filter-button">Все статусы <b>⌄</b></button></>}</section>; }
function MobileNav() { const icons = ['home-2', 'calendar', 'book', 'note', 'more-square']; return <BottomNavigation items={['Главная', 'Расписание', 'Учёба', 'Задания', 'Ещё'].map((label, i) => ({ id: label, label, icon: <img src={asset(icons[i])} alt="" /> }))} selectedId="Ещё" onSelect={() => undefined} className="grades-mobile-nav" />; }
export default function StudentGrades() {
  const [tab, setTab] = useState('Оценки');
  const groups = [{ title: 'Учёба', items: navItems.slice(0, 6) }, { title: 'Университет', items: [{ id: 'Обращения', label: 'Обращения', icon: <img src={asset('message-question')} alt="" /> }, { id: 'Помощь и FAQ', label: 'Помощь и FAQ', icon: <img src={asset('info-circle')} alt="" /> }] }];
  return <div className="student-grades"><div className="grades-layout"><NavigationSidebar role="Student" groups={groups} selectedId="Оценки и экзамены" onSelect={() => undefined} account={<NavigationAccount name="Мой профиль" role="Student" icon={<img src={asset('home-2')} alt="" />} trailing={<span>•••</span>} />} className="grades-sidebar" /><main className="grades-main"><header className="grades-desktop-header"><h1>Оценки и экзамены</h1><Search /><button className="grades-assistant"><Mascot size="s" alt="" />ИИ-помощник</button><button className="grades-bell"><img src={asset('notification-outline')} alt="" /></button><div className="grades-profile"><img src="/design-system/profile-avatar-reference.png" alt="" /><span><b>Анна</b><small>Студент · ИТ-21</small></span></div></header><HeaderMobile /><div className="grades-content"><FilterBar mobile={false} tab={tab} setTab={setTab} /><section className="grades-panel grades-recent"><h2>Последние результаты</h2><div className="grades-result-list">{results.map((item) => <ResultCard key={item.title} item={item} />)}</div></section><section className="grades-panel grades-disciplines"><h2>Результаты по дисциплинам <span>6</span></h2><div>{subjects.map((item, index) => <SubjectRow key={item.title} item={item} index={index} />)}</div></section></div></main></div><MobileNav /><div className="grades-mobile-stack"><FilterBar mobile tab={tab} setTab={setTab} /><section className="grades-panel grades-recent"><h2>Последние результаты</h2><div className="grades-result-list">{results.map((item) => <ResultCard key={item.title} item={item} />)}</div></section><section className="grades-panel grades-disciplines"><h2>Дисциплины <span>6</span></h2><div>{subjects.map((item, index) => <SubjectRow key={item.title} item={item} index={index} />)}</div></section></div></div>;
}
