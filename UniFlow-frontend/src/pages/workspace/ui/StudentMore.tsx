import { Bell, BookMarked, CircleHelp, Clock, Ellipsis, MessageSquare, Search, Settings, UserRound } from 'lucide-react';
import { Avatar, BottomNavigation, Mascot, NavigationAccount, NavigationItem, type NavigationLink } from '../../../shared/ui';
import './student-more.css';

const links = [
  ['attendance', 'Посещаемость', Clock],
  ['grades', 'Оценки и экзамены', BookMarked],
  ['threads', 'Обращения', MessageSquare],
  ['faq', 'Помощь и FAQ', CircleHelp],
  ['settings', 'Настройки', Settings],
] as const;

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
        <button aria-label="Уведомления" onClick={() => navigate('notices')}><Bell size={24} /></button>
        <button className="more-search" onClick={() => navigate('search')}>
          <Search size={20} /> Поиск по UniFlow
        </button>
      </header>
      <section>
        <h1>Ещё</h1>
        <NavigationAccount role="Student" icon={<UserRound size={20} />} trailing={<Ellipsis size={20} />} onClick={() => navigate('profile')} />
        <nav aria-label="Дополнительные разделы">
          {links.map(([id, label, Icon]) => (
            <NavigationItem key={id} label={label} icon={<Icon size={20} />} onClick={() => navigate(id)} />
          ))}
        </nav>
      </section>
      <BottomNavigation items={navigation} selectedId="more" onSelect={navigate} />
    </main>
  );
}
