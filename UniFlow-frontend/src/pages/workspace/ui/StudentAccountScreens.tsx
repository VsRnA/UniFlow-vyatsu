import { useMemo, useRef, useState } from 'react';
import { Avatar } from '../../../shared/ui';
import type { CurrentUser, GroupMembership } from '../../../entities/user';
import { useTheme, themes } from '../../../shared/theme';
import { useData, useCourses, type Api, type Assignment, type Material } from '../model/learning';
import { searchCatalog } from '../model/catalog';
import './account/account.css';
import './student-account-screens.css';

export type AccountScreen = 'profile' | 'settings' | 'search';
type SearchHit = { kind: 'course' | 'assignment' | 'material'; title: string; detail: string; id: number; courseId?: number };
type Props = {
  screen: AccountScreen;
  user: CurrentUser;
  groups: GroupMembership[];
  group: string;
  role: string;
  api: Api;
  onNavigate: (destination: string) => void;
  onSelectGroup: (id: number) => void;
  onBack?: () => void;
  onSignOut: () => void;
  onOpenAssignment: (assignment: Assignment) => void;
};

function AccountIcon({ name }: { name: string }) {
  const { dark } = useTheme();
  return <img alt="" src={`/design-system/account/${name}${dark ? '-dark' : ''}.svg`} />;
}

function Row({ icon, title, detail, open }: {
  icon: string;
  title: string;
  detail: string;
  open: () => void;
}) {
  return <button className="account-row" onClick={open}>
    <span className="account-tile"><AccountIcon name={icon} /></span>
    <span>{title}<small>{detail}</small></span>
    <b aria-hidden>→</b>
  </button>;
}

const titles = { profile: 'Профиль', settings: 'Настройки', search: 'Поиск' };

export default function StudentAccountScreens(props: Props) {
  const { screen, onNavigate, onBack } = props;
  const { dark } = useTheme();
  const [appearance, setAppearance] = useState(false);
  const themeOpen = screen === 'settings' && appearance;
  function back() {
    if (themeOpen) setAppearance(false);
    else if (onBack) onBack();
    else onNavigate('home');
  }
  return <div className={'student-account account-page' + (dark ? ' dark' : '')}>
    <div className="account-body">
      <header>
        <button aria-label="Назад" onClick={back}><AccountIcon name="back" /></button>
        <h1>{themeOpen ? 'Оформление' : titles[screen]}</h1>
      </header>
      {screen === 'profile' && <Profile {...props} />}
      {screen === 'settings' && (themeOpen ? <Appearance /> : <SettingsPage {...props} showAppearance={() => {
        setAppearance(true);
        window.scrollTo(0, 0);
      }} />)}
      {screen === 'search' && <SearchPage {...props} />}
    </div>
  </div>;
}

function Profile({ user, groups, group, role, onSelectGroup, onNavigate }: Props) {
  const membership = groups.find(item => item.code === group);
  const name = [user.firstName, user.lastName, user.middleName].filter(Boolean).join(' ');
  return <article>
    <div>
      <section className="account-stack">
        <div className="account-person">
          <Avatar name={name} />
          <div><strong>{name}</strong><small>{role} · ВятГУ</small><span className="account-badge">Подтверждён</span></div>
        </div>
        <hr />
        <small>Вузовская почта</small>
        <p>{user.email}</p>
      </section>
      <section className="account-stack">
        <h2>Учебные данные</h2>
        <label className="account-field">Учебная группа
          {groups.length > 1 ? <select value={membership?.id ?? ''} onChange={event => onSelectGroup(Number(event.target.value))}>
            <option value="" disabled>Группа не выбрана</option>
            {groups.map(item => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}
          </select> : <b>{group || 'Не выбрана'}</b>}
        </label>
        <div className="account-field">Роль<b>{role}</b></div>
        <p>Данные поступают из ВятГУ. Если обнаружили ошибку, напишите в поддержку.</p>
        <button className="account-action" onClick={() => onNavigate('threads')}>Сообщить об ошибке</button>
      </section>
    </div>
    <div>
      <section>
        <h2>Аккаунт</h2>
        <Row icon="message" title="Подключённые мессенджеры" detail="Настройки каналов" open={() => onNavigate('channels')} />
        <Row icon="settings" title="Настройки" detail="Уведомления, оформление и аккаунт" open={() => onNavigate('settings')} />
      </section>
      <section>
        <h2>Поддержка</h2>
        <Row icon="message" title="Обращения" detail="Ваши обращения и ответы" open={() => onNavigate('threads')} />
        <Row icon="info" title="Помощь и FAQ" detail="Частые вопросы" open={() => onNavigate('help')} />
      </section>
    </div>
  </article>;
}

function Appearance() {
  const { theme, setTheme } = useTheme();
  return <article>
    <section>
      <h2>Тема приложения</h2>
      {themes.map(option => <label key={option} className="account-theme">
        {option}
        <input type="radio" name="theme" checked={theme === option} onChange={() => setTheme(option)} />
      </label>)}
      <p>Системная тема автоматически использует оформление устройства.</p>
    </section>
  </article>;
}

function SettingsPage({ api, onNavigate, onSignOut, showAppearance }: Props & { showAppearance: () => void }) {
  const { theme } = useTheme();
  const dialog = useRef<HTMLDialogElement>(null);
  return <article>
    <div>
      <section>
        <h2>Приложение</h2>
        <Row icon="notification" title="Уведомления" detail="Все и непрочитанные" open={() => onNavigate('notifications')} />
        <Row icon="settings" title="Оформление" detail={theme} open={showAppearance} />
      </section>
      <section>
        <h2>Аккаунт</h2>
        <Row icon="profile" title="Профиль" detail="Личные и учебные данные" open={() => onNavigate('profile')} />
        <Row icon="message" title="Подключённые мессенджеры" detail="Настройки каналов" open={() => onNavigate('channels')} />
      </section>
    </div>
    <div>
      <section>
        <h2>Помощь</h2>
        <Row icon="info" title="Помощь и FAQ" detail="Инструкции по работе с UniFlow" open={() => onNavigate('help')} />
        <Row icon="message" title="Обращения" detail="Связаться с поддержкой" open={() => onNavigate('threads')} />
      </section>
      <section>
        <h2>Сеанс</h2>
        <p>Выход отключит этот мессенджер на всех устройствах. Учебные данные и другие подключения сохранятся.</p>
        <button className="account-action account-exit" disabled={api.busy} onClick={() => dialog.current?.showModal()}>Выйти из аккаунта</button>
      </section>
    </div>
    <dialog ref={dialog} aria-labelledby="account-exit-title">
      <section className="account-stack">
        <strong id="account-exit-title">Выйти из аккаунта?
          <button aria-label="Закрыть" onClick={() => dialog.current?.close()}><img src="/design-system/account/close.svg" alt="" /></button>
        </strong>
        <p>Для следующего входа понадобятся вузовская почта и действующий код.</p>
        <footer>
          <button className="account-action" onClick={() => dialog.current?.close()}>Отмена</button>
          <button className="account-action" disabled={api.busy} onClick={onSignOut}>Выйти</button>
        </footer>
      </section>
    </dialog>
  </article>;
}

export function SearchPage({ api, user, groups, group: groupCode, onNavigate, onOpenAssignment, compact = false }: Pick<Props, 'api' | 'user' | 'groups' | 'group' | 'onNavigate' | 'onOpenAssignment'> & { compact?: boolean }) {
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
  const loading = !!q && !!group && !api.error && (!courses || !tasks || !materials);
  const hits: SearchHit[] = [
    ...(catalog.found ?? []).map((course) => ({ kind: 'course' as const, title: course.name, detail: course.termCode || 'Курс', id: course.id })),
    ...(catalog.assignments ?? []).map((task) => ({ kind: 'assignment' as const, title: task.title, detail: task.courseName || courses?.find((course) => course.id === task.courseId)?.name || 'Задание', id: task.id, courseId: task.courseId })),
    ...(catalog.resources ?? []).map((material) => ({ kind: 'material' as const, title: material.title, detail: material.courseName, id: material.id, courseId: material.courseId })),
  ];
  const sections = [
    { kind: 'course', title: 'Курсы', icon: 'tab-courses' },
    { kind: 'assignment', title: 'Задания', icon: 'tab-tasks' },
    { kind: 'material', title: 'Материалы', icon: 'side-tasks' },
  ];
  return <article className={compact ? "account-search account-search--compact" : "account-search"}>
    <section>
      <label className="account-search-box">
        <img src="/design-system/figma-mobile/search-normal.svg" alt="" />
        <input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Поиск по UniFlow" aria-label="Поиск по UniFlow" />
        {query && <button onClick={() => setQuery('')} aria-label="Очистить поиск">×</button>}
      </label>
      {q && !loading && hits.length > 0 && !compact && <p role="status">Найдено: {hits.length}</p>}
    </section>
    <div className="account-search-results" hidden={compact && !q}>
    {compact && q && !loading && hits.length > 0 && <p role="status">Найдено: {hits.length}</p>}
    {!q && !compact && <>
      <section>
        <h2>Недавние запросы</h2>
        {!recent.length && <p>Пока нет запросов</p>}
        {recent.map(value => <Row key={value} icon="empty" title={value} detail="Недавний запрос" open={() => setQuery(value)} />)}
        {!!recent.length && <button className="account-action" onClick={() => remember([])}>Очистить историю</button>}
      </section>
      <section>
        <h2>Что можно найти</h2>
        <p>Курсы, задания и учебные материалы, доступные вам в UniFlow.</p>
        <Row icon="tab-tasks" title="Задания" detail="Все работы и тесты" open={() => onNavigate('tasks')} />
        <Row icon="tab-schedule" title="Расписание" detail="Занятия и аудитории" open={() => onNavigate('schedule')} />
        <Row icon="info" title="Помощь и FAQ" detail="Ответы на вопросы" open={() => onNavigate('help')} />
      </section>
    </>}
    {loading && <section role="status">Ищем по курсам, заданиям и материалам…</section>}
    {q && !loading && sections.map(section => {
      const rows = hits.filter(hit => hit.kind === section.kind);
      if (!rows.length) return null;
      return <section key={section.kind}>
        <h2>{section.title}<span>{rows.length}</span></h2>
        {rows.map(hit => <Row key={hit.id} icon={section.icon} title={hit.title} detail={hit.detail} open={() => openHit(hit)} />)}
      </section>;
    })}
    {q && !loading && !api.error && !hits.length && <section className="account-stack search-empty">
      <span className="account-tile"><img src="/design-system/figma-mobile/search-normal.svg" alt="" /></span>
      <h2>Ничего не найдено</h2>
      <p>Проверьте написание или попробуйте другой запрос. Поиск учитывает только доступные вам материалы.</p>
      <button className="account-action" onClick={() => setQuery('')}>Очистить запрос</button>
    </section>}
    {api.error && <section role="alert">{api.error} <button className="account-action" onClick={api.retry}>Повторить</button></section>}
    </div>
  </article>;
}
