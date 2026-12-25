import type { ReactNode } from 'react';

export type StatusIconState = 'unread' | 'read' | 'loading' | 'error';
export function StatusIcon({ status }: { status: StatusIconState }) {
  return <img className={`uf-message-status uf-message-status--${status}`} width="16" height="16" src={`/design-system/status-${status}.svg`} alt="" />;
}

export function ChatListItem({ name, message, time, avatar, unreadCount, notificationsOff = false, read = false, member = false, onClick }: { name: string; message?: string; time?: string; avatar?: ReactNode; unreadCount?: number; notificationsOff?: boolean; read?: boolean; member?: boolean; onClick?: () => void }) {
  const content = <>
    {avatar && <span className="uf-chat-item__avatar">{avatar}</span>}
    <span className="uf-chat-item__copy"><span className="uf-chat-item__title">{name}{notificationsOff && <span className="uf-chat-item__muted-icon" aria-label="Уведомления отключены">◌</span>}</span>
      {message && <span className="uf-chat-item__message">{message}</span>}
    </span>
    <span className="uf-chat-item__meta">{time && <time>{time}</time>}{read && <StatusIcon status="read" />}{Boolean(unreadCount) && <span className="uf-chat-item__badge">{unreadCount}</span>}</span>
  </>;
  if (onClick) return <button type="button" className={`uf-chat-item ${member ? 'uf-chat-item--member' : ''}`} onClick={onClick}>{content}</button>;
  return <article className={`uf-chat-item ${member ? 'uf-chat-item--member' : ''}`}>{content}</article>;
}

export type MessageKind = 'text' | 'image' | 'sticker' | 'image-text';
export function MessageBubble({ text, time, sender, direction = 'incoming', kind = 'text', media, receipt }: { text?: string; time?: string; sender?: string; direction?: 'incoming' | 'outgoing'; kind?: MessageKind; media?: ReactNode; receipt?: ReactNode }) {
  return <article className={`uf-message-bubble uf-message-bubble--${direction} uf-message-bubble--${kind}`}>
    {sender && <span className="uf-message-bubble__sender">{sender}</span>}
    {media && <div className="uf-message-bubble__media">{media}</div>}
    {text && <p>{text}</p>}
    {(time || receipt) && <footer>{time && <time>{time}</time>}{receipt}</footer>}
  </article>;
}

export function BottomSheetToolbar({ title, leading, trailing, children }: { title?: string; leading?: ReactNode; trailing?: ReactNode; children?: ReactNode }) {
  return <section className="uf-toolbar">
    <div className="uf-toolbar__grabber-wrap" aria-hidden="true"><span className="uf-toolbar__grabber" /></div>
    <header className="uf-toolbar__row">{leading}<h2 className="uf-toolbar__title">{title}</h2>{trailing}</header>
    {children}
  </section>;
}
