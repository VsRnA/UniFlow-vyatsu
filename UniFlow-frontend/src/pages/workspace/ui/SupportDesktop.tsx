import { useState, type ReactNode } from 'react';
import { DesktopHeader, NavigationAccount, NavigationSidebar } from '../../../shared/ui';
import './support-desktop.css';

type Screen = 'inbox' | 'faq';

const asset = (name: string) => `/design-system/figma-mobile/${name}.svg`;

function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <img className={className} src={asset(name)} alt="" />;
}

function Owl() {
  return (
    <span className="support-desktop__owl" aria-hidden="true">
      {['feet', 'silhouette', 'belly', 'folded-wings', 'face', 'eyes', 'beak'].map((part) => (
        <img key={part} src={`/design-system/assistant/owl/${part}.svg`} alt="" />
      ))}
    </span>
  );
}

function SupportCard({ className = '', children }: { className?: string; children: ReactNode }) {
  return <section className={`support-desktop__card ${className}`}>{children}</section>;
}

function CardTitle({ children, count }: { children: ReactNode; count?: number }) {
  return (
    <header className="support-desktop__card-title">
      <h2>{children}</h2>
      {count !== undefined && <span>{count}</span>}
    </header>
  );
}

function TicketRow({ title, meta, status, kind }: { title: string; meta: string; status: string; kind: string }) {
  return (
    <button className="support-desktop__ticket" type="button">
      <span className="support-desktop__row-icon"><Icon name="message-question" /></span>
      <span className="support-desktop__row-copy">
        <strong>{title}</strong>
        <small>{meta}</small>
        <span className={`support-desktop__status support-desktop__status--${kind}`}>{status}</span>
      </span>
      <span className="support-desktop__arrow">→</span>
    </button>
  );
}

function KnowledgeRow({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  return (
    <button className="support-desktop__knowledge-row" type="button">
      <span className="support-desktop__row-icon"><Icon name={icon} /></span>
      <span className="support-desktop__row-copy">
        <strong>{title}</strong>
        <small>{subtitle}</small>
      </span>
      <span className="support-desktop__arrow">→</span>
    </button>
  );
}

const studyItems = [
  ['home', 'Главная'],
  ['calendar', 'Расписание'],
  ['book', 'Курсы'],
  ['note', 'Задания'],
  ['clock', 'Посещаемость'],
  ['award', 'Оценки и экзамены'],
] as const;

function Sidebar({ screen, onNavigate }: { screen: Screen; onNavigate: (screen: Screen) => void }) {
  return (
    <NavigationSidebar
      role="Student"
      className="support-desktop__sidebar"
      selectedId={screen === 'inbox' ? 'support' : 'faq'}
      onSelect={(id) => { if (id === 'support' || id === 'faq') onNavigate(id === 'faq' ? 'faq' : 'inbox'); }}
      groups={[
        { title: 'Учёба', items: studyItems.map(([icon, label]) => ({ id: icon, label, icon: <Icon name={icon} /> })) },
        { title: 'Университет', items: [
          { id: 'support', label: 'Обращения', icon: <Icon name="message-question" /> },
          { id: 'faq', label: 'Помощь и FAQ', icon: <Icon name="info-circle" /> },
        ] },
      ]}
      account={
        <NavigationAccount
          role="Student"
          icon={<Icon name="profile" />}
          trailing={<Icon className="support-desktop__more" name="more-square" />}
        />
      }
    />
  );
}

function TopHeader({ title }: { title: string }) {
  return (
    <DesktopHeader
      className="support-desktop__header"
      title={title}
      search={<div className="support-desktop__search"><Icon name="search-normal" /><span>Поиск по UniFlow</span></div>}
      assistant={<button type="button" className="support-desktop__assistant"><Owl /><span>ИИ-помощник</span></button>}
      notifications={
        <div className="support-desktop__header-end">
          <button type="button" className="support-desktop__notification" aria-label="Уведомления"><Icon name="notification-outline" /></button>
          <div className="support-desktop__profile">
            <img src="/design-system/profile-avatar-reference.png" alt="" />
            <span><strong>Анна</strong><small>Студент · ИТ-21</small></span>
          </div>
        </div>
      }
    />
  );
}

function Inbox({ onFaq }: { onFaq: () => void }) {
  return (
    <div className="support-desktop__columns">
      <div className="support-desktop__left-column">
        <SupportCard className="support-desktop__tickets-card support-desktop__active-card">
          <div className="support-desktop__active-heading">
            <CardTitle count={2}>Активные</CardTitle>
            <button type="button" className="support-desktop__primary">Создать обращение</button>
          </div>
          <TicketRow title="Не отображается отметка посещения" meta="№ 123 · Посещаемость · 23 дек." status="Нужен ваш ответ" kind="warning" />
          <div className="support-desktop__divider" />
          <TicketRow title="Расхождение в расписании" meta="№ 121 · Расписание · 22 дек." status="В работе" kind="brand" />
        </SupportCard>
        <SupportCard className="support-desktop__tickets-card support-desktop__closed-card">
          <CardTitle count={2}>Завершённые</CardTitle>
          <TicketRow title="Не открывался материал курса" meta="№ 118 · Техническая проблема · 20 дек." status="Решено" kind="success" />
          <div className="support-desktop__divider" />
          <TicketRow title="Привязка аккаунта" meta="№ 112 · Аккаунт · 18 дек." status="Закрыто" kind="brand" />
        </SupportCard>
      </div>
      <SupportCard className="support-desktop__help-card">
        <CardTitle>Нужна помощь?</CardTitle>
        <p>Возможно, ответ уже есть в базе знаний.</p>
        <button type="button" className="support-desktop__secondary" onClick={onFaq}>Помощь и FAQ</button>
      </SupportCard>
    </div>
  );
}

function Faq({ onInbox }: { onInbox: () => void }) {
  return (
    <>
      <SupportCard className="support-desktop__faq-search">
        <div className="support-desktop__faq-input"><Icon name="search-normal" /><span>Найти ответ на вопрос</span></div>
      </SupportCard>
      <div className="support-desktop__columns support-desktop__faq-columns">
        <div className="support-desktop__left-column">
          <SupportCard className="support-desktop__knowledge-card">
            <CardTitle>Категории</CardTitle>
            <KnowledgeRow icon="book" title="Учёба и посещаемость" subtitle="2 статьи" />
            <div className="support-desktop__divider" />
            <KnowledgeRow icon="award" title="Задания и оценки" subtitle="2 статьи" />
            <div className="support-desktop__divider" />
            <KnowledgeRow icon="info-circle" title="Аккаунт и доступ" subtitle="1 статья" />
            <div className="support-desktop__divider" />
            <KnowledgeRow icon="message-question" title="Техническая помощь" subtitle="1 статья" />
          </SupportCard>
          <SupportCard className="support-desktop__popular-card">
            <CardTitle>Популярные вопросы</CardTitle>
            <KnowledgeRow icon="clock" title="Как отметить посещение занятия?" subtitle="Учёба и посещаемость" />
            <div className="support-desktop__divider" />
            <KnowledgeRow icon="award" title="Что делать, если не согласен с оценкой?" subtitle="Задания и оценки" />
            <div className="support-desktop__divider" />
            <KnowledgeRow icon="info-circle" title="Как привязать другой мессенджер?" subtitle="Аккаунт и доступ" />
          </SupportCard>
        </div>
        <SupportCard className="support-desktop__support-card">
          <CardTitle>Не нашли ответ?</CardTitle>
          <p>Опишите вопрос и направьте его в службу поддержки.</p>
          <button type="button" className="support-desktop__secondary" onClick={onInbox}>Создать обращение</button>
        </SupportCard>
      </div>
    </>
  );
}

export default function SupportDesktop() {
  const [screen, setScreen] = useState<Screen>('inbox');
  return (
    <main className="support-desktop">
      <Sidebar screen={screen} onNavigate={setScreen} />
      <div className="support-desktop__main">
        <TopHeader title={screen === 'inbox' ? 'Обращения' : 'Помощь и FAQ'} />
        <div className={`support-desktop__content ${screen === 'faq' ? 'support-desktop__content--faq' : ''}`}>
          {screen === 'inbox' ? <Inbox onFaq={() => setScreen('faq')} /> : <Faq onInbox={() => setScreen('inbox')} />}
        </div>
      </div>
    </main>
  );
}
