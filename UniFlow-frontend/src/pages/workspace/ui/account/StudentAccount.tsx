import { useState, type ReactNode } from 'react';
import { AccountNavigation, Icon } from './AccountNavigation';
import './account.css';

const titles = {
  profile: 'Профиль',
  settings: 'Настройки',
  channels: 'Подключённые мессенджеры',
  notifications: 'Уведомления',
  theme: 'Оформление',
  Telegram: 'Мессенджер',
  MAX: 'Мессенджер',
  VK: 'Мессенджер',
};
type Page = keyof typeof titles;
type Channel = 'Telegram' | 'MAX' | 'VK';

const categories = [
  ['Расписание', 'Изменения занятий, консультаций и экзаменов'],
  ['Задания и материалы', 'Новые задания, тесты и материалы'],
  ['Сроки сдачи', 'Напоминания о приближении дедлайнов'],
  ['Проверка работ', 'Оценка и комментарий преподавателя'],
  ['Объявления', 'Сообщения университета и курсов'],
  ['Обращения', 'Ответы и изменения статуса'],
  ['Мероприятия', 'Напоминания о сохранённых событиях'],
];
const themes = ['Системная', 'Светлая', 'Тёмная'];
const channels: Channel[] = ['Telegram', 'MAX', 'VK'];

function Card({ title, children, count }: { title: string; children: ReactNode; count?: number }) {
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
  onClick,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button className="account-row" role="switch" aria-checked={checked} onClick={onClick}>
      <span>
        {label}
        <small>{hint}</small>
      </span>
      <i />
    </button>
  );
}

function PersonalData({ report }: { report: () => void }) {
  const fields = [
    ['Учебная группа', 'ИТ-21'],
    ['Курс', '2 курс'],
    ['Семестр', '3 семестр'],
    ['Подгруппа', 'Не указана'],
  ];
  return (
    <>
      <section className="account-stack">
        <div className="account-person">
          <img src="/design-system/account/avatar.png" alt="" />
          <div>
            <strong>Анна Морозова</strong>
            <small>Студент · ВятГУ</small>
            <Badge>Подтверждён</Badge>
          </div>
        </div>
        <hr />
        <small>Вузовская почта</small>
        <p>anna.it21@vyatsu.ru</p>
      </section>
      <section className="account-stack">
        <h2>Учебные данные</h2>
        {fields.map(([key, value]) => (
          <div key={key} className="account-field">
            {key}
            <b>{value}</b>
          </div>
        ))}
        <p>Данные поступают из ВятГУ. Если обнаружили ошибку, напишите в поддержку.</p>
        <button className="account-action" onClick={report}>
          Сообщить об ошибке
        </button>
      </section>
    </>
  );
}

function Connection({
  name,
  connected,
  disconnect,
  connect,
}: {
  name: Channel;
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
            {name === 'Telegram' ? (
              <>
                <p>Через этот мессенджер открыт текущий сеанс UniFlow.</p>
                <p>Чтобы отключить текущий канал, сначала войдите в UniFlow через другой подключённый мессенджер.</p>
              </>
            ) : (
              <>
                <p>Этот канал связан с вузовским профилем Анны.</p>
                <button className="account-action" onClick={disconnect}>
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
            <button className="account-action" onClick={connect}>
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

export function SignedOut() {
  return (
    <div className="student-account">
      <main>
        <header>
          <h1>Вход в UniFlow</h1>
        </header>
        <article className="signedOut">
          <section className="account-stack">
            <strong>Вы вышли из UniFlow</strong>
            <p>Чтобы войти снова, откройте UniFlow через подключённый мессенджер MAX, VK или Telegram.</p>
          </section>
        </article>
      </main>
    </div>
  );
}

type Props = {
  onSignOut: () => void;
  initial: 'settings' | 'profile';
  mobile: boolean;
  navigate: (id: string) => void;
  open: (title: string) => void;
  close: () => void;
};

export function StudentAccount({ initial, mobile, navigate, open, close, onSignOut }: Props) {
  const [page, setPage] = useState<Page>(initial);
  const [theme, setTheme] = useState(themes[0]);
  const [external, setExternal] = useState(true);
  const [disabled, setDisabled] = useState(['MAX']);
  const [linked, setLinked] = useState<Channel[]>(['Telegram', 'MAX']);
  const [confirm, setConfirm] = useState(false);
  const dark = theme === 'Тёмная' && (page === 'theme' || page === 'settings');
  const settingsPage = page === 'settings';
  const [channelOrigin, setChannelOrigin] = useState<'notifications' | 'channels'>('channels');
  const parents: Partial<Record<Page, Page>> = {
    theme: 'settings',
    notifications: 'settings',
    channels: 'settings',
    Telegram: channelOrigin,
    VK: channelOrigin,
    MAX: channelOrigin,
  };
  function openChannel(name: Channel) {
    setChannelOrigin(page === 'notifications' ? 'notifications' : 'channels');
    setPage(name);
  }
  function back() {
    const parent = parents[page];
    if (parent) setPage(parent);
    else if (page !== initial) setPage(initial);
    else close();
  }
  function row(icon: string, title: string, hint: string, action: () => void, badge = false) {
    return (
      <button className="account-row" key={title} onClick={action}>
        <span className="account-tile">
          <Icon name={icon} dark={dark} />
        </span>
        <span>
          {title}
          <small>{hint}</small>
          {badge && <Badge>Подключён</Badge>}
        </span>
        <b>→</b>
      </button>
    );
  }
  function toggle(label: string, hint: string) {
    return (
      <Toggle
        key={label}
        label={label}
        hint={hint}
        checked={!disabled.includes(label)}
        onClick={() =>
          setDisabled((items) => (items.includes(label) ? items.filter((x) => x !== label) : [...items, label]))
        }
      />
    );
  }
  const channelLink = row('message', titles.channels, linked.join(', '), () => setPage('channels'));
  const requests = row(
    'message',
    'Обращения',
    settingsPage ? 'Связаться с поддержкой' : 'Ваши обращения и ответы',
    () => open('Обращения'),
  );
  const faq = row('info', 'Помощь и FAQ', settingsPage ? 'Инструкции по работе с UniFlow' : 'Частые вопросы', () =>
    open('Помощь и FAQ'),
  );
  function content() {
    switch (page) {
      case 'profile':
        return (
          <>
            <div>
              <PersonalData report={() => open('Сообщить об ошибке')} />
            </div>
            <div>
              <Card title="Аккаунт">
                {channelLink}
                {row('settings', 'Настройки', 'Уведомления, оформление и аккаунт', () => setPage('settings'))}
              </Card>
              <Card title="Поддержка">
                {requests}
                {faq}
              </Card>
            </div>
          </>
        );
      case 'settings':
        return (
          <>
            <div>
              <Card title="Приложение">
                {row('notification', 'Уведомления', external ? 'Включены' : 'Внешние отключены', () =>
                  setPage('notifications'),
                )}
                {row('settings', 'Оформление', theme, () => setPage('theme'))}
              </Card>
              <Card title="Аккаунт">
                {row('profile', 'Профиль', 'Личные и учебные данные', () => setPage('profile'))}
                {channelLink}
              </Card>
            </div>
            <div>
              <Card title="Помощь">
                {faq}
                {requests}
              </Card>
              <Card title="Сеанс">
                <p>Выход завершит текущий сеанс, но не удалит учебные данные.</p>
                <button
                  className="account-action account-exit"
                  onClick={(event) => {
                    event.currentTarget.closest('article')?.scrollTo(0, 0);
                    setConfirm(true);
                  }}
                >
                  Выйти из аккаунта
                </button>
              </Card>
            </div>
          </>
        );
      case 'channels':
        return (
          <>
            <div>
              {[true, false].map((connected) => {
                const group = channels.filter((name) => linked.includes(name) === connected);
                return (
                  group.length > 0 && (
                    <Card key={String(connected)} title={connected ? 'Подключены' : 'Доступные'} count={group.length}>
                      {group.map((name) =>
                        row(
                          'message',
                          name,
                          !connected
                            ? 'Не подключён'
                            : name === 'Telegram'
                              ? 'Текущий сеанс'
                              : 'Можно использовать для входа',
                          () => openChannel(name),
                          connected,
                        ),
                      )}
                    </Card>
                  )
                );
              })}
            </div>
            <Card title="Один профиль — несколько каналов">
              <p>
                Подключите мессенджеры к одной записи ВятГУ. Ваши курсы, оценки и расписание будут доступны независимо
                от канала входа.
              </p>
            </Card>
          </>
        );
      case 'notifications':
        return (
          <>
            <Card title="Доставка уведомлений">
              <Toggle
                label="В мессенджеры"
                hint="Получать уведомления за пределами UniFlow"
                checked={external}
                onClick={() => setExternal(!external)}
              />
              <p>Уведомления внутри приложения доступны всегда.</p>
            </Card>
            <Card title="Мессенджеры">
              {channels.map((name) =>
                linked.includes(name)
                  ? toggle(name, name === 'Telegram' ? 'Подключён · текущий канал' : 'Подключён')
                  : row('message', name, 'Не подключён', () => openChannel(name)),
              )}
            </Card>
            <Card title="Категории внешней доставки">
              {categories.map(([label, hint]) => toggle(label, hint))}
              {!external && <p>Внешняя доставка выключена. Выбранные категории сохраняются.</p>}
            </Card>
          </>
        );
      case 'theme':
        return (
          <Card title="Тема приложения">
            {themes.map((option) => (
              <button
                key={option}
                className="account-theme"
                aria-pressed={option === theme}
                onClick={() => setTheme(option)}
              >
                {option}
                <Icon name={option === theme ? 'checked' : 'empty'} dark={dark} />
              </button>
            ))}
            <p>Системная тема автоматически использует оформление устройства.</p>
          </Card>
        );
      default:
        return (
          <Connection
            name={page}
            connected={linked.includes(page)}
            disconnect={() => setConfirm(true)}
            connect={() => {
              setLinked([...linked, page]);
              setPage('channels');
            }}
          />
        );
    }
  }
  function accept() {
    setConfirm(false);
    if (settingsPage) onSignOut();
    else {
      setLinked(linked.filter((name) => name !== page));
      setPage('channels');
    }
  }
  return (
    <div className={'student-account' + (dark ? ' dark' : '')}>
      <AccountNavigation
        mobile={mobile}
        dark={dark}
        profile={page === 'profile'}
        navigate={navigate}
        open={open}
        settings={() => setPage('settings')}
        account={() => setPage('profile')}
      />
      <main>
        <header>
          <button aria-label="Назад" onClick={back}>
            <Icon name="back" dark={dark} />
          </button>
          <h1>{titles[page]}</h1>
        </header>
        <article key={page} className={page}>
          {content()}
        </article>
      </main>
      {confirm && (
        <dialog
          aria-labelledby="account-question"
          ref={(element) => element?.showModal()}
          onCancel={() => setConfirm(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setConfirm(false);
          }}
        >
          <section className="account-stack">
            <strong id="account-question">
              {settingsPage ? 'Выйти из аккаунта?' : `Отключить ${page}?`}
              <button aria-label="Закрыть" onClick={() => setConfirm(false)}>
                <Icon name="close" />
              </button>
            </strong>
            <p>
              {settingsPage
                ? 'Вы завершите текущий сеанс. Для входа снова откройте UniFlow через подключённый мессенджер.'
                : `Вход через ${page} станет недоступен. Telegram останется подключён, учебные данные сохранятся.`}
            </p>
            <footer>
              <button className="account-action" onClick={() => setConfirm(false)}>
                Отмена
              </button>
              <button className="account-action" onClick={accept}>
                {settingsPage ? 'Выйти' : 'Отключить'}
              </button>
            </footer>
          </section>
        </dialog>
      )}
    </div>
  );
}
