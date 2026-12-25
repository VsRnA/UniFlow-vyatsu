const study = [
  ['home', 'Главная'],
  ['schedule', 'Расписание'],
  ['courses', 'Курсы'],
  ['tasks', 'Задания'],
  ['attendance', 'Посещаемость'],
  ['grades', 'Оценки и экзамены'],
];
const tabs = [...study.slice(0, 2), ['courses', 'Учёба'], study[3], ['profile', 'Ещё']];

export function Icon({ name, dark = false }: { name: string; dark?: boolean }) {
  return <img alt="" src={`/design-system/account/${name}${dark ? '-dark' : ''}.svg`} />;
}

type Props = {
  dark: boolean;
  mobile: boolean;
  profile: boolean;
  navigate: (id: string) => void;
  open: (title: string) => void;
  settings: () => void;
  account: () => void;
};

export function AccountNavigation({ dark, mobile, profile, navigate, open, settings, account }: Props) {
  if (mobile)
    return (
      <nav className="account-tabs" aria-label="Основная навигация">
        {tabs.map(([id, title]) => (
          <button key={id} onClick={() => navigate(id)}>
            <Icon name={'tab-' + id} dark={dark} />
            {title}
          </button>
        ))}
      </nav>
    );

  return (
    <nav className="account-sidebar" aria-label="Основная навигация">
      <div>
        <strong>UniFlow</strong>
        <small>ВятГУ · Студент</small>
      </div>
      <section>
        <small>Учёба</small>
        {study.map(([id, title]) => (
          <button key={id} onClick={() => navigate(id)}>
            <Icon name={'side-' + id} dark={dark} />
            {title}
          </button>
        ))}
      </section>
      <section>
        <small>Университет</small>
        <button onClick={() => open('Обращения')}>
          <Icon name="side-message" dark={dark} />
          Обращения
        </button>
        <button onClick={() => open('Помощь и FAQ')}>
          <Icon name="side-info" dark={dark} />
          Помощь и FAQ
        </button>
      </section>
      <button className="account-settings" aria-current={!profile} onClick={settings}>
        <Icon name={profile ? 'side-settings' : 'side-active'} dark={dark} />
        Настройки
      </button>
      <hr />
      <button onClick={account}>
        <span>
          <Icon name="side-profile" dark={dark} />
        </span>
        <span>
          Мой профиль<small>Студент</small>
        </span>
        <Icon name="side-more" dark={dark} />
      </button>
    </nav>
  );
}
