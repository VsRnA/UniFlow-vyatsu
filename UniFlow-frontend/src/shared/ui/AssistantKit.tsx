import type { ReactNode, TextareaHTMLAttributes } from 'react';

export function AssistantHeader({ title = 'ИИ-помощник', subtitle, leading, trailing }: { title?: string; subtitle?: string; leading?: ReactNode; trailing?: ReactNode }) {
  return <header className="uf-assistant-header">{leading && <span>{leading}</span>}<span className="uf-card-row__copy"><strong>{title}</strong>{subtitle && <small>{subtitle}</small>}</span>{trailing}</header>;
}

export function AssistantMessage({ children, author = 'assistant', time, avatar }: { children: ReactNode; author?: 'assistant' | 'user'; time?: string; avatar?: ReactNode }) {
  return <article className={`uf-assistant-message uf-assistant-message--${author}`}>
    {author === 'assistant' && avatar && <span className="uf-assistant-message__avatar" aria-hidden="true">{avatar}</span>}
    <div className="uf-assistant-message__bubble">{children}{time && <time>{time}</time>}</div>
  </article>;
}

export function AssistantComposer({ state = 'default', placeholder = 'Напишите сообщение', onSubmit, disabled = false, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { state?: 'default' | 'draft' | 'waiting'; onSubmit?: () => void }) {
  return <form className={`uf-assistant-composer uf-assistant-composer--${state}`} onSubmit={(event) => { event.preventDefault(); onSubmit?.(); }}>
    <textarea {...props} placeholder={placeholder} disabled={disabled || state === 'waiting'} />
    <button type="submit" disabled={disabled || state === 'waiting'} aria-label="Отправить сообщение">➤</button>
  </form>;
}

export function SupportCategory({ title, description, icon, trailing, onClick }: { title: string; description?: string; icon?: ReactNode; trailing?: ReactNode; onClick?: () => void }) {
  const content = <>{icon && <span className="uf-artwork" aria-hidden="true">{icon}</span>}<span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{description && <span className="uf-card-row__meta">{description}</span>}</span>{trailing}</>;
  if (onClick) return <button type="button" className="uf-support-category" onClick={onClick}>{content}</button>;
  return <article className="uf-support-category">{content}</article>;
}
