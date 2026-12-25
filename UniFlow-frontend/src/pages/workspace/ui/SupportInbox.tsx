import { BottomNavigation } from '../../../shared/ui/Navigation';
import './support-inbox.css';

const navItems = [
  { id: 'home', label: 'Главная', asset: 'home-2.svg' },
  { id: 'schedule', label: 'Расписание', asset: 'calendar.svg' },
  { id: 'study', label: 'Учёба', asset: 'book.svg' },
  { id: 'tasks', label: 'Задания', asset: 'note.svg' },
  { id: 'more', label: 'Ещё', asset: 'more-square.svg' },
];

function BottomBar() {
  return (
    <BottomNavigation
      className="support-inbox__navigation"
      items={navItems.map((item) => ({
        id: item.id,
        label: item.label,
        icon: <img src={`/design-system/figma-mobile/${item.asset}`} alt="" />,
      }))}
      selectedId="more"
      onSelect={() => undefined}
    />
  );
}

type Ticket = {
  title: string;
  meta: string;
  status: string;
  statusKind: 'warning' | 'brand' | 'success';
};

function TicketRow({ ticket }: { ticket: Ticket }) {
  return (
    <button className="support-ticket" type="button">
      <span className="support-ticket__icon">
        <img src="/design-system/figma-mobile/message-question.svg" alt="" />
      </span>
      <span className="support-ticket__body">
        <span className="support-ticket__title">{ticket.title}</span>
        <span className="support-ticket__meta">{ticket.meta}</span>
        <span className={`support-ticket__status support-ticket__status--${ticket.statusKind}`}>
          {ticket.status}
        </span>
      </span>
      <span className="support-ticket__arrow" aria-hidden="true">→</span>
    </button>
  );
}

function TicketSection({ title, count, tickets, tallFirstTicket = false }: { title: string; count: number; tickets: Ticket[]; tallFirstTicket?: boolean }) {
  return (
    <section className="support-card support-card--list">
      <header className="support-card__heading">
        <h2>{title}</h2>
        <span>{count}</span>
      </header>
      {tickets.map((ticket, index) => (
        <div className="support-card__ticket-wrap" key={ticket.title}>
          {index > 0 && <div className="support-card__divider" />}
          <div className={tallFirstTicket && index === 0 ? 'support-ticket--tall' : undefined}>
            <TicketRow ticket={ticket} />
          </div>
        </div>
      ))}
    </section>
  );
}

export default function SupportInbox() {
  return (
    <main className="support-inbox">
      <header className="support-inbox__top">
        <div className="support-inbox__profile-row">
          <button type="button" className="support-inbox__profile">
            <img className="support-inbox__avatar" src="/design-system/profile-avatar-reference.png" alt="" />
            <span className="support-inbox__profile-copy">
              <strong>Анна</strong>
              <small>ИТ-21 · 24 декабря</small>
            </span>
          </button>
          <button type="button" className="support-inbox__action" aria-label="ИИ-помощник">
            <span className="support-inbox__owl" aria-hidden="true">
              <img src="/design-system/assistant/owl/feet.svg" alt="" />
              <img src="/design-system/assistant/owl/silhouette.svg" alt="" />
              <img src="/design-system/assistant/owl/belly.svg" alt="" />
              <img src="/design-system/assistant/owl/folded-wings.svg" alt="" />
              <img src="/design-system/assistant/owl/face.svg" alt="" />
              <img src="/design-system/assistant/owl/eyes.svg" alt="" />
              <img src="/design-system/assistant/owl/beak.svg" alt="" />
            </span>
          </button>
          <button type="button" className="support-inbox__action" aria-label="Уведомления">
            <img src="/design-system/figma-mobile/notification-outline.svg" alt="" />
          </button>
        </div>
        <div className="support-inbox__search">
          <img src="/design-system/figma-mobile/search-normal.svg" alt="" />
          <span>Поиск по UniFlow</span>
        </div>
      </header>

      <div className="support-inbox__scroll">
        <section className="support-card support-card--management">
          <h1>Обращения</h1>
          <button type="button" className="support-inbox__create">Создать обращение</button>
        </section>

        <TicketSection
          title="Активные"
          count={2}
          tallFirstTicket
          tickets={[
            { title: 'Не отображается отметка посещения', meta: '№ 123 · Посещаемость · 23 дек.', status: 'Нужен ваш ответ', statusKind: 'warning' },
            { title: 'Расхождение в расписании', meta: '№ 121 · Расписание · 22 дек.', status: 'В работе', statusKind: 'brand' },
          ]}
        />

        <TicketSection
          title="Завершённые"
          count={2}
          tickets={[
            { title: 'Не открывался материал курса', meta: '№ 118 · Техническая проблема · 20 дек.', status: 'Решено', statusKind: 'success' },
            { title: 'Привязка аккаунта', meta: '№ 112 · Аккаунт · 18 дек.', status: 'Закрыто', statusKind: 'brand' },
          ]}
        />

        <section className="support-card support-card--help">
          <h2>Нужна помощь?</h2>
          <p>Найдите ответ в разделе помощи и FAQ.</p>
          <button type="button" className="support-inbox__faq">Помощь и FAQ</button>
        </section>
      </div>
      <BottomBar />
    </main>
  );
}
