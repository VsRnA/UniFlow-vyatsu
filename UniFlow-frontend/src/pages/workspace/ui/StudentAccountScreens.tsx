import { RowArrow } from '../../../shared/ui/RowArrow';
import { freshness } from '../model/queryCache';
import { avatarUrl } from '../model/avatar';
import { openDialog } from './openDialog';
import { useMemo, useRef, useState } from 'react';
import { useBotSession } from '../../../features/bot-auth';
import { AccountNavigation } from './account/AccountNavigation';
import { portalListQuizzes, portalGetAccount, portalDisconnectChannel, portalSetChannel, portalSetPreference, type StudentAccount } from '../../../shared/api/academic.generated';
import { Avatar } from '../../../shared/ui';
import type { CurrentUser, GroupMembership } from '../../../entities/user';
import { useTheme, themes } from '../../../shared/theme';
import { useData, useCachedData, useTasks, useCourses, type Api, type Assignment, type Material } from '../model/learning';
import { searchCatalog } from '../model/catalog';
import './account/account.css';
import './student-account-screens.css';

export type AccountScreen = 'profile' | 'settings' | 'channels' | 'search';
type SearchHit = { kind: 'course' | 'assignment' | 'material' | 'quiz'; title: string; detail: string; id: number; courseId?: number };
type Props = {
  screen: AccountScreen;
  mobile?: boolean;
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
  onOpenQuiz?: (id: number) => void;
};

function AccountIcon({ name }: { name: string }) {
  const { dark } = useTheme();
  return <img alt="" src={`/design-system/account/${name}${dark ? '-dark' : ''}.svg`} />;
}

function Row({ icon, title, detail, open, connected }: {
  icon: string;
  title: string;
  connected?: boolean;
  detail: string;
  open: () => void;
}) {
  return <button className="account-row" onClick={open}>
    <span className="account-tile"><AccountIcon name={icon} /></span>
    <span>{title}<small>{detail}</small>{connected && <Badge>Подключён</Badge>}</span>
    <RowArrow />
  </button>;
}

function Card({ title, children, count }: { title: string; children: React.ReactNode; count?: number }) {
  return (
    <section>
      <h2>
        {title}
        {count !== undefined && <span>{count}</span>}
      </h2>
      {children}
    </section>
  );
}

function Badge({ children }: { children: string }) {
  return <span className="account-badge">{children}</span>;
}

function Toggle({
  label,
  hint,
  checked,
  disabled,
  onClick,
}: {
  label: string;
  hint: string;
  checked: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button className="account-row" disabled={disabled} role="switch" aria-checked={checked} onClick={onClick}>
      <span>
        {label}
        <small>{hint}</small>
      </span>
      <i />
    </button>
  );
}

const titles = {
  profile: 'Профиль', settings: 'Настройки', search: 'Поиск', channels: 'Подключённые мессенджеры',
  notifications: 'Уведомления', theme: 'Оформление', connection: 'Мессенджер',
};
const providers = { telegram: 'Telegram', max: 'MAX', vk: 'VK' };
type Channel = StudentAccount['channels'][number];
type Preference = StudentAccount['preferences'][number];

export default function StudentAccountScreens(props: Props) {
  const { signOutNotice } = useBotSession();
  const { screen, api, onNavigate, mobile, group, groups } = props;
  const { dark, theme } = useTheme();
  const [detail, setDetail] = useState<'notifications' | 'theme'>();
  const [provider, select] = useState<Channel['provider']>();
  const dialog = useRef<HTMLDialogElement>(null);
  const groupId = groups.find(item => item.code === group)?.id;
  const accountKey = 'account:' + groupId;
  const account = useCachedData(api, screen === 'search' ? '' : accountKey, freshness.profile,
    signal => portalGetAccount({ groupId }, api.token, signal));
  function setUpdated(value: StudentAccount) {
    api.cache.setQueryData([accountKey], value);
  }
  const page = provider ? 'connection' : detail ?? screen;
  const channel = account?.channels.find(item => item.provider === provider);
  const current = account?.channels.find(item => item.current);
  const external = account?.preferences.find(item => item.code === 'external');
  const summary = account?.channels.filter(item => item.connected).map(item => providers[item.provider]).join(', ') || 'Нет подключений';
  function back() {
    api.clearFeedback();
    if (provider) select(undefined);
    else if (detail) setDetail(undefined);
    else if (props.onBack) props.onBack();
    else onNavigate('home');
  }
  function changePreference(item: Preference) {
    if (!account) return;
    void api.run(async () => {
      const result = await portalSetPreference({ body: { code: item.code, enabled: !item.enabled } }, api.token);
      setUpdated({ ...account, preferences: account.preferences.map(row => row.code === item.code ? { ...row, ...result } : row) });
    }, '', false);
  }
  function changeChannel(item: Channel) {
    if (!account) return;
    void api.run(async () => {
      const result = await portalSetChannel({ body: { provider: item.provider, enabled: !item.enabled } }, api.token);
      setUpdated({ ...account, channels: account.channels.map(row => ({
        ...row, enabled: result.find(entry => entry.provider === row.provider)?.enabled ?? row.enabled,
      })) });
    }, '', false);
  }
  function checkConnection() {
    void api.run(async () => {
      const fresh = await portalGetAccount({ groupId }, api.token);
      setUpdated(fresh);
      if (!fresh.channels.some(item => item.provider === provider && item.connected)) {
        throw new Error('Подключение пока не найдено. Проверьте привязку в мессенджере.');
      }
      select(undefined);
      setDetail(undefined);
      if (screen !== 'channels') onNavigate('channels');
    }, '', false);
  }
  function confirm() {
    dialog.current?.close();
    if (!provider) return props.onSignOut();
    void api.run(async () => {
      await portalDisconnectChannel({ provider }, api.token);
      select(undefined);
      if (account) setUpdated({ ...account, channels: account.channels.map(item => item.provider === provider
        ? { ...item, connected: false, enabled: false } : item) });
    }, '', false);
  }
  function channelRow(item: Channel) {
    const hint = item.current ? 'Текущий сеанс' : 'Можно использовать для входа';
    return <Row key={item.provider} icon="message" title={providers[item.provider]}
      detail={item.connected ? hint : 'Не подключён'} connected={item.connected}
      open={() => { api.clearFeedback(); select(item.provider); }} />;
  }
  function content() {
    if (screen === 'search') return <SearchPage {...props} />;
    if (!account) return api.error ? null : <article role="status"><section>Загрузка профиля…</section></article>;
    if (!external) return <article role="alert"><section>
      Не удалось загрузить параметры уведомлений. <button onClick={api.retry}>Повторить</button>
    </section></article>;
    if (channel) return <article>
      <Connection name={providers[channel.provider]} connected={channel.connected} current={channel.current}
        busy={api.busy} disconnect={() => openDialog(dialog.current)} connect={checkConnection} />
    </article>;
    if (page === 'profile') return <Profile {...props} account={account} summary={summary} />;
    if (page === 'theme') return <Appearance />;
    if (page === 'channels') return <article>
      <div>{[true, false].map(connected => {
        const rows = account.channels.filter(item => item.connected === connected);
        return rows.length > 0 && <Card key={String(connected)} title={connected ? 'Подключены' : 'Доступные'} count={rows.length}>
          {rows.map(channelRow)}
        </Card>;
      })}</div>
      <Card title="Один профиль — несколько каналов">
        <p>Подключите мессенджеры к одной записи ВятГУ. Ваши курсы, оценки и расписание будут доступны независимо от канала входа.</p>
      </Card>
    </article>;
    if (page === 'notifications') return <article className="notifications">
      <Card title="Доставка уведомлений">
        <Toggle label={external.title} hint={external.hint} checked={external.enabled} disabled={api.busy} onClick={() => changePreference(external)} />
        <p>Уведомления всегда доступны в UniFlow. Включите нужные мессенджеры ниже, чтобы получать сообщения от ботов даже при закрытом приложении.</p>
      </Card>
      <Card title="Мессенджеры">
        {account.channels.map(item => item.connected
          ? <Toggle key={item.provider} label={providers[item.provider]} hint={item.current ? 'Подключён · текущий канал' : 'Подключён'}
              checked={item.enabled} disabled={api.busy || !external.enabled} onClick={() => changeChannel(item)} />
          : channelRow(item))}
      </Card>
      <Card title="Категории внешней доставки">
        {account.preferences.filter(item => item.code !== 'external').map(item =>
          <Toggle key={item.code} label={item.title} hint={item.hint} checked={item.enabled}
            disabled={api.busy || !external.enabled} onClick={() => changePreference(item)} />)}
        {!external.enabled && <p>Внешняя доставка выключена. Выбранные категории сохраняются.</p>}
      </Card>
    </article>;
    return <article>
      <div>
        <Card title="Приложение">
          <Row icon="notification" title="Уведомления" detail={external.enabled ? 'Включены' : 'Внешние отключены'} open={() => setDetail('notifications')} />
          <Row icon="settings" title="Оформление" detail={theme} open={() => setDetail('theme')} />
        </Card>
        <Card title="Аккаунт">
          <Row icon="profile" title="Профиль" detail="Личные и учебные данные" open={() => onNavigate('profile')} />
          <Row icon="message" title={titles.channels} detail={summary} open={() => onNavigate('channels')} />
        </Card>
      </div>
      <div>
        <Card title="Помощь">
          <Row icon="info" title="Помощь и FAQ" detail="Инструкции по работе с UniFlow" open={() => onNavigate('help')} />
          <Row icon="message" title="Обращения" detail="Связаться с поддержкой" open={() => onNavigate('threads')} />
        </Card>
        <Card title="Сеанс">
          <p>{signOutNotice} Учебные данные сохранятся.</p>
          <button className="account-action account-exit" disabled={api.busy} onClick={() => openDialog(dialog.current)}>Выйти из аккаунта</button>
        </Card>
      </div>
    </article>;
  }
  return <div className={'student-account' + (mobile === undefined ? ' account-page' : ' account-full') + (dark ? ' dark' : '')}>
    {mobile !== undefined && <AccountNavigation role={props.role} mobile={mobile} dark={dark} profile={page === 'profile'} navigate={onNavigate}
      open={title => onNavigate(title === 'Обращения' ? 'threads' : 'faq')}
      settings={() => { setDetail(undefined); select(undefined); onNavigate('settings'); }} account={() => onNavigate('profile')} />}
    <main className="account-body">
      <header>
        <button aria-label="Назад" onClick={back}><AccountIcon name="back" /></button>
        <h1>{titles[page]}</h1>
      </header>
      {screen !== 'search' && api.error && <section role="alert">{api.error} <button onClick={api.retry}>Повторить</button></section>}
      <div key={page} className="account-view">{content()}</div>
    </main>
    <dialog ref={dialog} aria-labelledby="account-question">
      <section className="account-stack">
        <strong id="account-question">{provider ? 'Отключить ' + providers[provider] + '?' : 'Выйти из аккаунта?'}
          <button aria-label="Закрыть" onClick={() => dialog.current?.close()}><img src="/design-system/account/close.svg" alt="" /></button>
        </strong>
        <p>{provider ? 'Вход через ' + providers[provider] + ' станет недоступен. ' + (current ? providers[current.provider] + ' останется подключён, ' : '') + 'учебные данные сохранятся.'
          : signOutNotice}</p>
        <footer>
          <button className="account-action" onClick={() => dialog.current?.close()}>Отмена</button>
          <button className="account-action" disabled={api.busy} onClick={confirm}>{provider ? 'Отключить' : 'Выйти'}</button>
        </footer>
      </section>
    </dialog>
  </div>;
}

function Profile({ api, user, groups, group, role, onSelectGroup, onNavigate, account, summary }: Props & { account: StudentAccount; summary: string }) {
  const membership = groups.find(item => item.code === group);
  const teacher = membership?.role === 'teacher';
  const courses = useCourses(api, teacher ? group : '');
  const teaching = courses?.filter(course => course.teacherUserId === user.id);
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
  return <article>
    <div>
      <section className="account-stack">
        <div className="account-person">
          {account.avatar ? <img src={avatarUrl(account.avatar)} alt="" /> : <Avatar name={name} />}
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
        {teacher ? <>
          <div className="account-field">Кафедра<b>Не указана</b></div>
          <h2>Учебная нагрузка</h2>
          <p>Курсов в группе · {teaching?.length ?? '…'}</p>
          {teaching?.map(course => <button key={course.id} className="account-action" onClick={() => onNavigate('course:' + course.id)}>{course.name}</button>)}
          <button className="account-action" onClick={() => onNavigate('courses')}>Курсы и группы</button>
        </> : <>
        <div className="account-field">Курс<b>{account.studyYear ? account.studyYear + ' курс' : 'Не указан'}</b></div>
        <div className="account-field">Семестр<b>{account.semester ? account.semester + ' семестр' : 'Не указан'}</b></div>
        <div className="account-field">Подгруппа<b>{account.subgroup || 'Не указана'}</b></div>
        </>}
        <p>Данные поступают из ВятГУ. Если обнаружили ошибку, напишите в поддержку.</p>
        <button className="account-action" onClick={() => onNavigate('report-profile')}>Сообщить об ошибке</button>
      </section>
    </div>
    <div>
      <section>
        <h2>Аккаунт</h2>
        <Row icon="message" title="Подключённые мессенджеры" detail={summary} open={() => onNavigate('channels')} />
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
      {themes.map(option => <button key={option} className="account-theme" aria-pressed={theme === option} onClick={() => setTheme(option)}>
        {option}
        <AccountIcon name={theme === option ? 'checked' : 'empty'} />
      </button>)}
      <p>Системная тема автоматически использует оформление устройства.</p>
    </section>
  </article>;
}

export function SearchPage({ api, user, groups, group: groupCode, onNavigate, onOpenAssignment, onOpenQuiz, compact = false }: Pick<Props, 'api' | 'user' | 'groups' | 'group' | 'onNavigate' | 'onOpenAssignment' | 'onOpenQuiz'> & { compact?: boolean }) {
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
    if (hit.kind === 'quiz') {
      onOpenQuiz?.(hit.id);
      return;
    }
    if (hit.kind === 'assignment') {
      const task = tasks?.find(item => item.id === hit.id);
      if (task) onOpenAssignment(task);
      return;
    }
    onNavigate('course:' + (hit.courseId ?? hit.id) + (hit.kind === 'material' ? ':materials' : ''));
  }
  const group = groups.find((item) => item.code === groupCode);
  const q = query.trim().toLocaleLowerCase('ru');
  const courses = useCourses(api, q && group ? group.code : '');
  const tasks = useTasks(api, courses);
  const materialsKey = courses ? JSON.stringify(courses.map((course) => course.id)) + ':materials' : '';
  const materials = useCachedData(api, materialsKey, freshness.materials, async (signal) => {
    const all: (Material & { courseId: number; courseName: string })[] = [];
    for (const course of courses ?? []) {
      const rows = await api.get<Material[]>(`/academic/v1/courses/${course.id}/materials`, signal);
      all.push(...rows.map((material) => ({ ...material, courseId: course.id, courseName: course.name })));
    }
    return all;
  });
  const quizKey = onOpenQuiz && (group?.role === 'student' || group?.role === 'leader') && q ? 'quizzes/' + group.id : '';
  const quizzes = useData(api, quizKey, signal => portalListQuizzes({ groupId: group!.id }, api.token, signal));
  const catalog = useMemo(() => searchCatalog(q, courses ?? [], tasks, materials), [q, courses, tasks, materials]);
  const loading = !!q && !!group && !api.error && (!courses || !tasks || !materials || (!!quizKey && !quizzes));
  const hits: SearchHit[] = [
    ...(catalog.found ?? []).map((course) => ({ kind: 'course' as const, title: course.name, detail: course.termCode || 'Курс', id: course.id })),
    ...(catalog.assignments ?? []).map((task) => ({ kind: 'assignment' as const, title: task.title, detail: task.courseName || courses?.find((course) => course.id === task.courseId)?.name || 'Задание', id: task.id, courseId: task.courseId })),
    ...(quizzes ?? []).filter(quiz => [quiz.title, quiz.subject].some(text => text?.toLocaleLowerCase('ru').includes(q)))
      .map(quiz => ({ kind: 'quiz' as const, title: quiz.title, detail: [quiz.subject, quiz.training ? 'Тренировка' : 'Тест'].filter(Boolean).join(' · '), id: quiz.id })),
    ...(catalog.resources ?? []).map((material) => ({ kind: 'material' as const, title: material.title, detail: material.courseName, id: material.id, courseId: material.courseId })),
  ];
  const sections = [
    { kind: 'course', title: 'Курсы', icon: 'tab-courses' },
    { kind: 'assignment', title: 'Задания', icon: 'tab-tasks' },
    { kind: 'quiz', title: 'Тесты', icon: 'tab-tasks' },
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
        <p>Курсы, задания, тесты и учебные материалы, доступные вам в UniFlow.</p>
        <Row icon="tab-tasks" title="Задания" detail="Все работы и тесты" open={() => onNavigate('tasks')} />
        <Row icon="tab-schedule" title="Расписание" detail="Занятия и аудитории" open={() => onNavigate('schedule')} />
        <Row icon="info" title="Помощь и FAQ" detail="Ответы на вопросы" open={() => onNavigate('help')} />
      </section>
    </>}
    {loading && <section role="status">Ищем по курсам, заданиям, тестам и материалам…</section>}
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

function Connection({
  name,
  current, busy,
  connected,
  disconnect,
  connect,
}: {
  name: string;
  current: boolean;
  busy: boolean;
  connected: boolean;
  disconnect: () => void;
  connect: () => void;
}) {
  return (
    <>
      <section className="account-stack">
        <strong>{name}</strong>
        {connected ? (
          <>
            <Badge>Подключён</Badge>
            {current ? (
              <>
                <p>Через этот мессенджер открыт текущий сеанс UniFlow.</p>
                <p>Чтобы отключить текущий канал, сначала войдите в UniFlow через другой подключённый мессенджер.</p>
              </>
            ) : (
              <>
                <p>Этот канал связан с вашим вузовским профилем.</p>
                <button disabled={busy} className="account-action" onClick={disconnect}>
                  Отключить мессенджер
                </button>
              </>
            )}
          </>
        ) : (
          <>
            <p>
              Чтобы подключить {name}, откройте UniFlow в этом мессенджере и подтвердите привязку к своей вузовской
              записи.
            </p>
            <hr />
            <h2>Как подключить</h2>
            <p>1. Откройте бота UniFlow в {name}.</p>
            <p>2. Подтвердите университетскую почту и код, если приложение запросит их.</p>
            <p>3. Вернитесь в этот раздел и проверьте статус подключения.</p>
            <button disabled={busy} className="account-action" onClick={connect}>
              Проверить подключение
            </button>
          </>
        )}
      </section>
      <Card title="Данные аккаунта">
        <p>Подключение или отключение мессенджера не изменяет ваши учебные данные.</p>
      </Card>
    </>
  );
}
