import type { HTMLAttributes, ReactNode } from 'react';

export function HomeworkCard({ subject, description, variant = 'default', icon }: { subject: string; description: string; variant?: 'default' | 'compact'; icon?: ReactNode }) {
  return <article className={`uf-homework-card uf-homework-card--${variant}`}>
    {variant === 'default' ? <><strong>{subject}</strong><span>{description}</span></> : <><span className="uf-homework-card__label">{icon} Домашнее задание</span><strong>{description}</strong></>}
  </article>;
}

export function NewBadge({ children = 'Новое' }: { children?: ReactNode }) {
  return <span className="uf-new-badge">{children}</span>;
}

export function Mascot({ alt = 'Сова UniFlow', size = 'm', className = '', compact = false, artwork }: { artwork?: string; compact?: boolean; alt?: string; size?: 's' | 'm' | 'l'; className?: string }) {
  const layers = ['feet', 'silhouette', 'belly', 'folded-wings', 'face', 'eyes', 'beak'] as const;
  return <span className={['uf-mascot', `uf-mascot--${size}`, className].filter(Boolean).join(' ')} role="img" aria-label={alt}>
    <span className="uf-mascot__owl" aria-hidden="true">
      {layers.map((layer) => <img key={layer} className={`uf-mascot__layer uf-mascot__layer--${layer}`} src={`/design-system/${artwork ?? (compact ? 'tasks/owl' : 'owl')}/${layer}.svg`} alt="" />)}
    </span>
  </span>;
}

export function MascotWidget({ title, description, action, className = '' }: { title: string; description?: string; action?: ReactNode; className?: string }) {
  return <section className={['uf-mascot-widget', className].filter(Boolean).join('')}>
    <div className="uf-mascot-widget__copy"><h2>{title}</h2>{description && <p>{description}</p>}{action}</div>
    <Mascot size="m" />
  </section>;
}

export function Widget({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={['uf-widget', className].filter(Boolean).join('')}>
    {(title || action) && <header className="uf-widget__header">{title && <h2>{title}</h2>}{action}</header>}
    <div className="uf-widget__body">{children}</div>
  </section>;
}

export function Container({ children, className = '', ...props }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return <div {...props} className={['uf-container', className].filter(Boolean).join(' ')}>{children}</div>;
}

export function ScoreCards({ children, title, action }: { children: ReactNode; title?: string; action?: ReactNode }) {
  return <section className="uf-score-cards">{(title || action) && <header>{title && <h2>{title}</h2>}{action}</header>}<div className="uf-score-cards__items">{children}</div></section>;
}
