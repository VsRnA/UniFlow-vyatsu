import type { ReactNode } from 'react';

export function SettingsRow({ title, description, value, leading, trailing, onClick }: { title: string; description?: string; value?: string; leading?: ReactNode; trailing?: ReactNode; onClick?: () => void }) {
  const content = <>{leading && <span className="uf-settings-row__leading" aria-hidden="true">{leading}</span>}<span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{description && <span className="uf-card-row__meta">{description}</span>}</span>{value && <span className="uf-settings-row__value">{value}</span>}{trailing}</>;
  if (onClick) return <button type="button" className="uf-settings-row" onClick={onClick}>{content}</button>;
  return <div className="uf-settings-row">{content}</div>;
}

export function SettingsToggleRow({ title, description, checked, onChange, icon, disabled = false }: { title: string; description?: string; checked: boolean; onChange: (checked: boolean) => void; icon?: ReactNode; disabled?: boolean }) {
  return <div className="uf-settings-row">
    {icon && <span className="uf-settings-row__leading" aria-hidden="true">{icon}</span>}
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{description && <span className="uf-card-row__meta">{description}</span>}</span>
    <button className="uf-switch" type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} />
  </div>;
}

export function ProfileIdentity({ name, subtitle, avatar, actions }: { name: string; subtitle?: string; avatar?: ReactNode; actions?: ReactNode }) {
  return <section className="uf-profile-identity">{avatar && <span className="uf-profile-identity__avatar">{avatar}</span>}<span className="uf-card-row__copy"><strong>{name}</strong>{subtitle && <small>{subtitle}</small>}</span>{actions}</section>;
}

export function ProfilePhoto({ src = '/design-system/profile-avatar-reference.png', alt = 'Фото профиля', size = 56 }: { src?: string; alt?: string; size?: number }) {
  return <img className="uf-profile-photo" src={src} alt={alt} width={size} height={size} />;
}

export function AuthCard({ title, description, children, footer, className = '' }: { title: string; description?: string; children: ReactNode; footer?: ReactNode; className?: string }) {
  return <section className={['uf-auth-card', className].filter(Boolean).join(' ')}>
    <header><h1>{title}</h1>{description && <p>{description}</p>}</header>
    <div className="uf-auth-card__body">{children}</div>
    {footer && <footer>{footer}</footer>}
  </section>;
}

export function AuthNotice({ children, icon, tone = 'info' }: { children: ReactNode; icon?: ReactNode; tone?: 'info' | 'warning' | 'error' }) {
  return <div className={`uf-auth-notice uf-auth-notice--${tone}`}>{icon && <span aria-hidden="true">{icon}</span>}<div>{children}</div></div>;
}
