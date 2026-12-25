import type { ReactNode } from 'react';

export function ScheduleChangeBanner({ title, description, icon, action }: { title: string; description?: string; icon?: ReactNode; action?: ReactNode }) {
  return <section className="uf-schedule-change">{icon && <span className="uf-schedule-change__icon" aria-hidden="true">{icon}</span>}<span className="uf-card-row__copy"><strong>{title}</strong>{description && <small>{description}</small>}</span>{action}</section>;
}

export function ExamPreviewCard({ title, date, place, status, icon, compact = false, onClick }: { title: string; date: string; place?: string; status?: string; icon?: ReactNode; compact?: boolean; onClick?: () => void }) {
  const content = <><span className="uf-exam-preview__top">{icon && <span className="uf-artwork" aria-hidden="true">{icon}</span>}{status && <span className="uf-status-pill">{status}</span>}</span><span className="uf-exam-preview__title">{title}</span><span className="uf-exam-preview__meta">{date}</span>{place && <span className="uf-exam-preview__meta">{place}</span>}</>;
  if (onClick) return <button type="button" className={`uf-exam-preview ${compact ? 'uf-exam-preview--compact' : ''}`} onClick={onClick}>{content}</button>;
  return <article className={`uf-exam-preview ${compact ? 'uf-exam-preview--compact' : ''}`}>{content}</article>;
}

export function CourseActivityRow({ course, activity, time, icon, onClick }: { course: string; activity: string; time?: string; icon?: ReactNode; onClick?: () => void }) {
  const content = <>{icon && <span className="uf-artwork" aria-hidden="true">{icon}</span>}<span className="uf-card-row__copy"><span className="uf-card-row__title">{course}</span><span className="uf-card-row__meta">{activity}</span></span>{time && <time className="uf-card-row__meta">{time}</time>}</>;
  if (onClick) return <button type="button" className="uf-course-activity" onClick={onClick}>{content}</button>;
  return <div className="uf-course-activity">{content}</div>;
}

export function NewsCard({ title, description, image, category, onClick }: { title: string; description?: string; image?: ReactNode; category?: string; onClick?: () => void }) {
  const content = <>{image && <span className="uf-news-card__image">{image}</span>}<span className="uf-news-card__copy">{category && <small>{category}</small>}<strong>{title}</strong>{description && <span>{description}</span>}</span></>;
  if (onClick) return <button type="button" className="uf-news-card" onClick={onClick}>{content}</button>;
  return <article className="uf-news-card">{content}</article>;
}

export function EventCard({ title, description, date, image, saved = false, onSave, onClick }: { title: string; description?: string; date?: string; image?: ReactNode; saved?: boolean; onSave?: () => void; onClick?: () => void }) {
  return <article className="uf-event-card">
    {image && <div className="uf-event-card__image">{image}</div>}
    <div className="uf-event-card__content"><div className="uf-card__header"><span className="uf-card-row__meta">{date}</span>{onSave && <button type="button" aria-pressed={saved} aria-label={saved ? 'Убрать из сохранённых' : 'Сохранить'} onClick={onSave}>{saved ? '♥' : '♡'}</button>}</div><h3>{title}</h3>{description && <p>{description}</p>}{onClick && <button className="uf-event-card__open" type="button" onClick={onClick}>Подробнее</button>}</div>
  </article>;
}

export function CurrentQrSession({ title, code, status = 'open', timeLeft, description, action }: { title: string; code?: string; status?: 'open' | 'waiting' | 'claimed' | 'expired'; timeLeft?: string; description?: string; action?: ReactNode }) {
  const labels = { open: 'Идёт сейчас', waiting: 'Ожидание', claimed: 'На проверке', expired: 'Время вышло' };
  return <section className={`uf-qr-session uf-qr-session--${status}`}>
    <header><span className="uf-status-pill">{labels[status]}</span>{timeLeft && <span>{timeLeft}</span>}</header>
    <h2>{title}</h2>
    {description && <p>{description}</p>}
    {code && <code>{code}</code>}
    {action && <footer>{action}</footer>}
  </section>;
}

export function QrScannerPanel({ state = 'ready', title, description, camera, action }: { state?: 'ready' | 'scanning' | 'claimed' | 'expired' | 'camera-blocked'; title?: string; description?: string; camera?: ReactNode; action?: ReactNode }) {
  const defaults = {
    ready: ['Наведите камеру на QR-код', 'Удерживайте код в рамке'],
    scanning: ['Проверяем код', 'Не закрывайте камеру'],
    claimed: ['Отметка отправлена', 'Ожидает подтверждения преподавателя'],
    expired: ['Код больше не действует', 'Попросите преподавателя открыть перекличку'],
    'camera-blocked': ['Нет доступа к камере', 'Разрешите доступ в настройках браузера'],
  } as const;
  return <section className={`uf-qr-scanner uf-qr-scanner--${state}`}>
    <div className="uf-qr-scanner__viewfinder">{camera ?? <span aria-hidden="true">▦</span>}</div>
    <h2>{title ?? defaults[state][0]}</h2>
    <p>{description ?? defaults[state][1]}</p>
    {action && <footer>{action}</footer>}
  </section>;
}
