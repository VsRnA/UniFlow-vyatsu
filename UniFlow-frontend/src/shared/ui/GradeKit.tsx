import type { ReactNode } from 'react';

export function GradeSubject({ title, code, score, subtitle, artwork, trailing }: { title: string; code?: string; score?: string; subtitle?: string; artwork?: ReactNode; trailing?: ReactNode }) {
  return <article className="uf-grade-subject">
    {artwork && <span className="uf-artwork" aria-hidden="true">{artwork}</span>}
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{(code || subtitle) && <span className="uf-card-row__meta">{code}{code && subtitle ? ' · ' : ''}{subtitle}</span>}</span>
    {score && <span className={`uf-grade-subject__score uf-grade-subject__score--${Math.round(Number(score))}`}>{score}</span>}
    {trailing}
  </article>;
}

export function GradeWorkRow({ title, score, maximum, status, date, trailing }: { title: string; score?: string; maximum?: string; status?: 'graded' | 'pending' | 'credit' | 'returned'; date?: string; trailing?: ReactNode }) {
  const label = { graded: 'Оценено', pending: 'На проверке', credit: 'Зачёт', returned: 'Возвращено' }[status ?? 'graded'];
  return <div className="uf-grade-work-row">
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{date && <span className="uf-card-row__meta">{date}</span>}</span>
    <span className={`uf-status-pill uf-status-pill--${status ?? 'graded'}`}>{score && `${score}${maximum ? ` / ${maximum}` : ''}`}{!score && label}</span>
    {trailing}
  </div>;
}

export function SemesterCard({ title, average, credits, children }: { title: string; average?: string; credits?: string; children?: ReactNode }) {
  return <section className="uf-semester-card">
    <header><h2>{title}</h2>{average && <strong>{average}</strong>}</header>
    {credits && <span className="uf-semester-card__credits">{credits}</span>}
    {children && <div className="uf-semester-card__body">{children}</div>}
  </section>;
}

export function ExamParameter({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) {
  return <div className="uf-exam-parameter">{icon && <span aria-hidden="true">{icon}</span>}<span className="uf-card-row__copy"><span className="uf-card-row__meta">{label}</span><strong>{value}</strong></span></div>;
}
