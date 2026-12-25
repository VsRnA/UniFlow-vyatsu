import type { ReactNode } from 'react';

export function NotificationItem({ title, body, time, icon, read = false, trailing, onClick }: { title: string; body?: string; time?: string; icon?: ReactNode; read?: boolean; trailing?: ReactNode; onClick?: () => void }) {
  const content = <>
    {icon && <span className="uf-notification-item__icon" aria-hidden="true">{icon}</span>}
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{body && <span className="uf-card-row__meta">{body}</span>}</span>
    <span className="uf-notification-item__meta">{time}{!read && <i aria-label="Непрочитано" />}</span>
    {trailing}
  </>;
  if (onClick) return <button type="button" className={`uf-notification-item ${read ? 'uf-notification-item--read' : ''}`} onClick={onClick}>{content}</button>;
  return <article className={`uf-notification-item ${read ? 'uf-notification-item--read' : ''}`}>{content}</article>;
}

export function SearchField({ value, onChange, placeholder = 'Поиск по UniFlow', leading, trailing, className = '' }: { value: string; onChange: (value: string) => void; placeholder?: string; leading?: ReactNode; trailing?: ReactNode; className?: string }) {
  return <label className={['uf-search-field', className].filter(Boolean).join(' ')}>
    {leading && <span aria-hidden="true">{leading}</span>}
    <input type="search" value={value} onChange={(event) => onChange(event.currentTarget.value)} placeholder={placeholder} />
    {trailing}
  </label>;
}

export function NotificationFilters({ items, selected, onSelect }: { items: Array<{ id: string; label: string; count?: number }>; selected: string; onSelect: (id: string) => void }) {
  return <div className="uf-notification-filters" role="group" aria-label="Фильтры уведомлений">{items.map((item) => <button key={item.id} type="button" aria-pressed={selected === item.id} onClick={() => onSelect(item.id)}>{item.label}{item.count !== undefined && <span>{item.count}</span>}</button>)}</div>;
}
