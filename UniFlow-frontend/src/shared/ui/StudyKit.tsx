import type { ReactNode } from 'react';

export type CourseCardProps = {
  title: string;
  subtitle?: string;
  activity?: string;
  artwork?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
};

export function CourseCard({ title, subtitle, activity, artwork, trailing, onClick }: CourseCardProps) {
  const content = <>
    {artwork && <span className="uf-artwork" aria-hidden="true">{artwork}</span>}
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{(subtitle || activity) && <span className="uf-card-row__meta">{subtitle ?? activity}</span>}</span>
    {trailing && <span className="uf-card-row__trailing">{trailing}</span>}
  </>;

  if (onClick) return <button type="button" className="uf-study-course uf-study-course--interactive" onClick={onClick}>{content}</button>;
  return <article className="uf-study-course">{content}</article>;
}

export type StudyRowProps = {
  title: string;
  description?: string;
  meta?: string;
  artwork?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
};

export function MaterialRow({ title, description, meta, artwork, trailing, onClick }: StudyRowProps) {
  const content = <>
    {artwork && <span className="uf-artwork" aria-hidden="true">{artwork}</span>}
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{description && <span className="uf-card-row__meta">{description}</span>}{meta && <span className="uf-card-row__meta">{meta}</span>}</span>
    {trailing && <span className="uf-card-row__trailing">{trailing}</span>}
  </>;
  if (onClick) return <button type="button" className="uf-card-row uf-study-row--interactive" onClick={onClick}>{content}</button>;
  return <div className="uf-card-row">{content}</div>;
}

export function AnnouncementRow({ title, body, date, icon, trailing, onClick }: { title: string; body: string; date?: string; icon?: ReactNode; trailing?: ReactNode; onClick?: () => void }) {
  const content = <>
    {icon && <span className="uf-artwork" aria-hidden="true">{icon}</span>}
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span><span className="uf-card-row__meta">{body}</span>{date && <span className="uf-card-row__meta">{date}</span>}</span>
    {trailing && <span className="uf-card-row__trailing">{trailing}</span>}
  </>;
  if (onClick) return <button type="button" className="uf-card-row uf-study-row--interactive" onClick={onClick}>{content}</button>;
  return <article className="uf-card-row">{content}</article>;
}

export function CourseHeader({ title, subtitle, artwork, actions }: { title: string; subtitle?: string; artwork?: ReactNode; actions?: ReactNode }) {
  return <header className="uf-course-header">
    {artwork && <span className="uf-course-header__artwork" aria-hidden="true">{artwork}</span>}
    <span className="uf-course-header__copy"><h2>{title}</h2>{subtitle && <span>{subtitle}</span>}</span>
    {actions && <span className="uf-course-header__actions">{actions}</span>}
  </header>;
}

export function PromoCard({ title, description, artwork, action }: { title: string; description?: string; artwork?: ReactNode; action?: ReactNode }) {
  return <section className="uf-promo-card">
    {artwork && <span className="uf-promo-card__artwork" aria-hidden="true">{artwork}</span>}
    <div className="uf-promo-card__copy"><h2>{title}</h2>{description && <p>{description}</p>}</div>
    {action}
  </section>;
}
