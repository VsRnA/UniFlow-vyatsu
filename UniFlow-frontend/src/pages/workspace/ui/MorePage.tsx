import { Bell, BookMarked, CircleHelp, ClipboardList, Clock, Ellipsis, MessageSquare, Search, Settings, UserRound, Users } from 'lucide-react';
import { Avatar, BottomNavigation, Mascot, NavigationAccount, NavigationItem, type NavigationLink } from '../../../shared/ui';
import './student-more.css';

const studentLinks = [
  ['attendance', 'Посещаемость', Clock],
  ['grades', 'Оценки и экзамены', BookMarked],
] as const;

const teacherLinks = [
  ['attendance', 'Посещаемость', Users],
  ['journal', 'Журнал', ClipboardList],
] as const;

const commonLinks = [
  ['threads', 'Обращения', MessageSquare],
  ['faq', 'Помощь и FAQ', CircleHelp],
  ['settings', 'Настройки', Settings],
] as const;

type Props = {
  firstName: string;
  group: string;
  day: string;
  role: 'Student' | 'Teacher';
  navigation?: NavigationLink[];
  navigate: (id: string) => void;
  openAssistant: () => void;
};

export function MorePage({ role, firstName, group, day, navigation, navigate, openAssistant }: Props) {
  const links = [...(role === 'Teacher' ? teacherLinks : studentLinks), ...commonLinks];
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
        <NavigationAccount role={role} icon={<UserRound size={20} />} trailing={<Ellipsis size={20} />} onClick={() => navigate('profile')} />
        <nav aria-label="Дополнительные разделы">
          {links.map(([id, label, Icon]) => (
            <NavigationItem key={id} label={label} icon={<Icon size={20} />} onClick={() => navigate(id)} />
          ))}
        </nav>
      </section>
      {navigation && <BottomNavigation items={navigation} selectedId="more" onSelect={navigate} />}
    </main>
  );
}
