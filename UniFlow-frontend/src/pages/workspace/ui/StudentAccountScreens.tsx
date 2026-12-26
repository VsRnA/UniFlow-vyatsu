import { useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Bell, BookOpen, Check, ChevronRight, CircleHelp,
  Clock3, LogOut, Search, Settings, UserRound, Users,
} from 'lucide-react';
import type { CurrentUser, GroupMembership } from '../../../entities/user';
import { apiRequest } from '../../../shared/api';
import { useTheme, themes } from '../../../shared/theme';
import { useData, useCourses, type Api, type Assignment, type Material } from '../model/learning';
import { searchCatalog } from '../model/catalog';
import './student-account-screens.css';

export type AccountScreen = 'profile' | 'settings' | 'notifications' | 'search';
type SearchHit = { kind: 'course' | 'assignment' | 'material'; title: string; detail: string; id: number; courseId?: number };
type UserNotice = { id: number; body: string; createdAt: string; readAt: string | null };
type Props = {
  screen: AccountScreen;
  user: CurrentUser;
  groups: GroupMembership[];
  group: string;
  role: string;
  api: Api;
  onNavigate: (destination: string) => void;
  onSelectGroup: (id: number) => void;
  onSignOut: () => void;
  onOpenAssignment: (assignment: Assignment) => void;
};

const noticePath = (groupId: number) => `/portal/v1/groups/${groupId}/notices`;

export default function StudentAccountScreens(props: Props) {
  if (props.screen === 'profile') return <Profile {...props} />;
  if (props.screen === 'settings') return <SettingsPage {...props} />;
  if (props.screen === 'notifications') return <NotificationsPage {...props} />;
  return <SearchPage {...props} />;
}

function Profile({ user, groups, group, role, onSelectGroup, onNavigate }: Props) {
  const membership = groups.find((item) => item.code === group);
  return <div className="account-screen account-profile">
    <div className="account-profile-main">
    <header className="account-heading"><span className="account-avatar">{user.firstName[0]}{user.lastName[0]}</span><div><h2>{user.firstName} {user.lastName}{user.middleName ? ` ${user.middleName}` : ''}</h2><p>Студент · ВятГУ · {user.email}</p><span className="account-status"><Check size={13}/> Подтверждён</span></div></header>
    <section className="account-card"><h3>Учебные данные</h3>
      <label className="account-field"><span>Учебная группа</span><select value={membership?.id ?? ''} onChange={(e) => onSelectGroup(Number(e.target.value))} disabled={!groups.length}><option value="" disabled>Группа не выбрана</option>{groups.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}</select></label>
      <div className="account-detail"><span>Роль</span><strong>{role}</strong></div>
      <p className="account-note">Если данные об учебной группе или роли указаны неверно, обратитесь в учебный офис.</p>
      <button className="account-report" onClick={() => onNavigate('threads')}>Сообщить об ошибке</button>
    </section>
    </div>
    <aside className="account-profile-aside">
    <section className="account-card"><h3>Аккаунт</h3>
      <button className="account-row" onClick={() => onNavigate('channels')}><Users/><span><b>Подключённые мессенджеры</b><small>Настройки каналов уведомлений</small></span><ChevronRight/></button>
      <button className="account-row" onClick={() => onNavigate('settings')}><Settings/><span><b>Настройки</b><small>Уведомления и параметры приложения</small></span><ChevronRight/></button>
    </section>
    <section className="account-card"><h3>Поддержка</h3>
      <button className="account-row" onClick={() => onNavigate('threads')}><CircleHelp/><span><b>Обращения</b><small>Вопросы и ответы поддержки</small></span><ChevronRight/></button>
      <button className="account-row" onClick={() => onNavigate('help')}><BookOpen/><span><b>Помощь и FAQ</b><small>Ответы на частые вопросы</small></span><ChevronRight/></button>
    </section>
    </aside>
  </div>;
}

function SettingsPage({ api, onNavigate, onSignOut }: Props) {
  const { theme, setTheme } = useTheme();
  return <div className="account-screen account-settings">
    <section className="account-card"><h3>Приложение</h3>
      <button className="account-row" onClick={() => onNavigate('notifications')}><Bell/><span><b>Уведомления</b><small>Настройки каналов и события</small></span><ChevronRight/></button>
      <div className="account-theme"><span><Settings/><b>Оформление</b></span><div className="account-theme-options" role="group" aria-label="Тема приложения">{themes.map((option) => <button key={option} className={theme === option ? 'selected' : ''} aria-pressed={theme === option} onClick={() => setTheme(option)}>{option}</button>)}</div></div>
    </section>
    <section className="account-card"><h3>Аккаунт</h3>
      <button className="account-row" onClick={() => onNavigate('profile')}><UserRound/><span><b>Профиль</b><small>Личные и учебные данные</small></span><ChevronRight/></button>
      <button className="account-row" onClick={() => onNavigate('channels')}><Users/><span><b>Подключённые мессенджеры</b><small>Настройки каналов</small></span><ChevronRight/></button>
    </section>
    <section className="account-card"><h3>Помощь</h3>
      <button className="account-row" onClick={() => onNavigate('help')}><CircleHelp/><span><b>Помощь и FAQ</b><small>Инструкции по работе с UniFlow</small></span><ChevronRight/></button>
      <button className="account-row" onClick={() => onNavigate('threads')}><CircleHelp/><span><b>Обращения</b><small>Связаться с поддержкой</small></span><ChevronRight/></button>
    </section>
    <section className="account-card"><h3>Сеанс</h3><p className="account-note">Выход отключит этот мессенджер на всех устройствах. Учебные данные и другие подключения сохранятся. Для входа понадобятся почта и действующий код.</p><button className="account-row account-signout" disabled={api.busy} onClick={onSignOut}><LogOut/><span><b>Выйти из аккаунта</b></span><ArrowRight/></button></section>
  </div>;
}

function NotificationsPage({ api, groups, group: groupCode, onNavigate }: Props) {
  const group = groups.find((item) => item.code === groupCode);
  const path = group ? noticePath(group.id) : '';
  const items = useData(api, path, (signal) => api.get<UserNotice[]>(path, signal));
  const [unreadOnly, setUnreadOnly] = useState(false);
  const unread = items?.filter((item) => !item.readAt);
  const filtered = (unreadOnly ? unread : items) ?? [];
  async function markAll() {
    if (!unread?.length) return;
    await api.run(async () => {
      for (const item of unread) await apiRequest(path + '/read', { token: api.token, method: 'POST', body: { id: item.id } });
    }, 'Все уведомления прочитаны');
  }
  return <div className="account-screen">
    <section className="account-card notification-tools"><button className={unreadOnly ? 'account-filter' : 'account-filter selected'} onClick={() => setUnreadOnly(false)}>Все</button><button className={unreadOnly ? 'account-filter selected' : 'account-filter'} onClick={() => setUnreadOnly(true)}>Непрочитанные{unread?.length ? ` · ${unread.length}` : ''}</button><div className="notification-actions"><span>{items?.length ?? '…'} уведомлений</span>{!!unread?.length && <button className="account-button" disabled={api.busy} onClick={() => void markAll()}>Прочитать все</button>}<button className="account-icon-button" aria-label="Настройки" onClick={() => onNavigate('settings')}><Settings size={18}/></button></div></section>
    {api.error && <p className="account-error" role="alert">{api.error} <button onClick={api.retry}>Повторить</button></p>}
    {!items && !api.error && <section className="account-card account-loading">Загружаем уведомления…</section>}
    {items && filtered.length === 0 && <section className="account-card account-empty"><span><Bell/></span><h3>{unreadOnly ? 'Непрочитанных уведомлений нет' : 'Уведомлений пока нет'}</h3><p>Здесь появятся обновления по занятиям, заданиям и обращениям.</p>{unreadOnly && <button className="account-button" onClick={() => setUnreadOnly(false)}>Все уведомления</button>}</section>}
    {!!filtered.length && <section className="account-card notification-list">{filtered.map((item) => <article className={`notification-item ${item.readAt ? '' : 'unread'}`} key={item.id}><span className="notification-icon"><Bell size={18}/></span><div><div className="notification-meta"><span>{new Date(item.createdAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Kirov' })}</span>{!item.readAt && <span className="notification-dot" aria-label="Новое"/>}</div><h3>{item.body}</h3>{!item.readAt && <button className="notification-read" disabled={api.busy} onClick={() => void api.save(path + '/read', { id: item.id }, 'POST', 'Уведомление прочитано')}>Новое · Отметить прочитанным</button>}</div><Clock3 size={15}/></article>)}</section>}
  </div>;
}

function SearchPage({ api, user, groups, group: groupCode, onNavigate, onOpenAssignment }: Props) {
  const [query, setQuery] = useState('');
  const historyKey = 'uniflow:search:' + user.id + ':' + groupCode;
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      const values = JSON.parse(sessionStorage.getItem(historyKey) ?? '[]');
      return Array.isArray(values) ? values.filter(value => typeof value === 'string').slice(0, 5) : [];
    } catch {
      return [];
    }
  });
  function remember(values: string[]) {
    setRecent(values);
    try {
      sessionStorage.setItem(historyKey, JSON.stringify(values));
    } catch {
      // Private browsing can disable storage. Keep the current screen usable.
    }
  }
  function openHit(hit: SearchHit) {
    const value = query.trim();
    remember([value, ...recent.filter(item => item !== value)].slice(0, 5));
    if (hit.kind === 'assignment') {
      const task = tasks?.find(item => item.id === hit.id);
      if (task) onOpenAssignment(task);
      return;
    }
    onNavigate('course:' + (hit.courseId ?? hit.id) + (hit.kind === 'material' ? ':materials' : ''));
  }
  const group = groups.find((item) => item.code === groupCode);
  const courses = useCourses(api, group?.code ?? '');
  const taskKey = courses ? JSON.stringify(courses.map((course) => course.id)) : '';
  const tasks = useData(api, taskKey, async (signal) => {
    const all: Assignment[] = [];
    for (const course of courses ?? []) all.push(...await api.get<Assignment[]>(`/academic/v1/courses/${course.id}/assignments`, signal));
    return all;
  });
  const materialsKey = courses ? JSON.stringify(courses.map((course) => course.id)) + ':materials' : '';
  const materials = useData(api, materialsKey, async (signal) => {
    const all: (Material & { courseId: number; courseName: string })[] = [];
    for (const course of courses ?? []) {
      const rows = await api.get<Material[]>(`/academic/v1/courses/${course.id}/materials`, signal);
      all.push(...rows.map((material) => ({ ...material, courseId: course.id, courseName: course.name })));
    }
    return all;
  });
  const q = query.trim().toLocaleLowerCase('ru');
  const catalog = useMemo(() => searchCatalog(q, courses ?? [], tasks, materials), [q, courses, tasks, materials]);
  const loading = !!q && (!courses || !tasks || !materials);
  const hits: SearchHit[] = [
    ...(catalog.found ?? []).map((course) => ({ kind: 'course' as const, title: course.name, detail: course.termCode || 'Курс', id: course.id })),
    ...(catalog.assignments ?? []).map((task) => ({ kind: 'assignment' as const, title: task.title, detail: task.courseName || courses?.find((course) => course.id === task.courseId)?.name || 'Задание', id: task.id, courseId: task.courseId })),
    ...(catalog.resources ?? []).map((material) => ({ kind: 'material' as const, title: material.title, detail: material.courseName, id: material.id, courseId: material.courseId })),
  ];
  return <div className="account-screen search-screen">
    <label className="search-box"><Search size={20}/><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Курсы, задания, материалы" aria-label="Поиск по UniFlow"/>{query && <button onClick={() => setQuery('')} aria-label="Очистить поиск">×</button>}</label>
    {!q ? <><section className="account-card"><h3>Недавние запросы</h3>{recent.length ? <>
      {recent.map(value => <button className="account-row" key={value} onClick={() => setQuery(value)}><Clock3 size={16} />{value}</button>)}
      <button className="notification-read" onClick={() => remember([])}>Очистить историю</button>
    </> : <p className="account-note">Пока нет запросов</p>}</section><section className="account-card"><h3>Что можно найти</h3><p className="account-note">Поиск по курсам, заданиям и материалам. Быстрые переходы к разделам доступны ниже.</p><button className="account-row" onClick={() => onNavigate('tasks')}><Check/><span><b>Задания</b><small>Все работы и тесты</small></span><ChevronRight/></button><button className="account-row" onClick={() => onNavigate('schedule')}><Clock3/><span><b>Расписание</b><small>Занятия и аудитории</small></span><ChevronRight/></button><button className="account-row" onClick={() => onNavigate('help')}><CircleHelp/><span><b>Помощь и FAQ</b><small>Ответы на вопросы</small></span><ChevronRight/></button></section></> : loading ? <section className="account-card account-loading">Ищем по курсам, заданиям и материалам…</section> : hits.length ? <section className="account-card search-results"><div className="search-result-count">Найдено: {hits.length}</div>{hits.map((hit) => <button className="account-row" key={`${hit.kind}-${hit.id}`} onClick={() => openHit(hit)}><BookOpen/><span><b>{hit.title}</b><small>{hit.detail}{hit.kind === 'material' ? ' · Учебный материал' : ''}</small></span><ChevronRight/></button>)}</section> : <section className="account-card account-empty"><span><Search/></span><h3>Ничего не найдено</h3><p>Попробуйте изменить запрос или проверьте написание.</p></section>}
    {api.error && <p className="account-error" role="alert">{api.error} <button onClick={api.retry}>Повторить</button></p>}
  </div>;
}
