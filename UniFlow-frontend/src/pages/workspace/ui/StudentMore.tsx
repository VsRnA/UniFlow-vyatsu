import { Avatar, BottomNavigation, Mascot, NavigationAccount, NavigationItem, type NavigationLink } from '../../../shared/ui';
import './student-more.css';

const links = [
  ['attendance', 'Посещаемость', 'attendance'],
  ['grades', 'Оценки и экзамены', 'grades'],
  ['threads', 'Обращения', 'message'],
  ['faq', 'Помощь и FAQ', 'info'],
  ['settings', 'Настройки', 'settings'],
];

function icon(name: string, size = 20) {
  return <img alt="" width={size} height={size} src={`/design-system/${name}.svg`} />;
}

type Props = {
  firstName: string;
  group: string;
  day: string;
  navigation: NavigationLink[];
  navigate: (id: string) => void;
  openAssistant: () => void;
};

export function StudentMore({ firstName, group, day, navigation, navigate, openAssistant }: Props) {
  const date = new Date(day).toLocaleDateString('ru-RU', { timeZone: 'UTC', day: 'numeric', month: 'long' });
  return (
    <main className="student-more">
      <header>
        <button className="more-identity" onClick={() => navigate('profile')}>
          <Avatar name={firstName} />
          <span>{firstName}<small>{group} · {date}</small></span>
        </button>
        <button aria-label="ИИ-помощник" onClick={openAssistant}><Mascot size="s" /></button>
        <button aria-label="Уведомления" onClick={() => navigate('notices')}>{icon('figma-mobile/notification-outline', 24)}</button>
        <button className="more-search" onClick={() => navigate('search')}>
          {icon('figma-mobile/search-normal')} Поиск по UniFlow
        </button>
      </header>
      <section>
        <h1>Ещё</h1>
        <NavigationAccount role="Student" icon={icon('account/side-profile')} trailing={icon('account/side-more')} onClick={() => navigate('profile')} />
        <nav aria-label="Дополнительные разделы">
          {links.map(([id, label, asset]) => (
            <NavigationItem key={id} label={label} icon={icon('account/side-' + asset)} onClick={() => navigate(id)} />
          ))}
        </nav>
      </section>
      <BottomNavigation items={navigation} selectedId="more" onSelect={navigate} />
    </main>
  );
}
