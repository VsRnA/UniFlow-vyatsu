import type { ReactNode } from 'react';

export type AttendanceState = 'open' | 'waiting' | 'claimed' | 'present' | 'closed';
const attendanceCopy: Record<AttendanceState, string> = {
  open: 'Перекличка открыта',
  waiting: 'Ожидает отметки',
  claimed: 'На проверке',
  present: 'Отмечен',
  closed: 'Перекличка закрыта',
};

export function AttendancePanel({ state, title, description, code, countdown, action, children }: { state: AttendanceState; title: string; description?: string; code?: string; countdown?: string; action?: ReactNode; children?: ReactNode }) {
  return <section className={`uf-attendance-panel uf-attendance-panel--${state}`}>
    <header className="uf-attendance-panel__header"><span className={`uf-status-pill uf-status-pill--${state}`}>{attendanceCopy[state]}</span>{countdown && <span className="uf-attendance-panel__countdown">{countdown}</span>}</header>
    <h2>{title}</h2>
    {description && <p className="uf-attendance-panel__description">{description}</p>}
    {code && <code className="uf-attendance-panel__code">{code}</code>}
    {children && <div className="uf-attendance-panel__body">{children}</div>}
    {action && <footer className="uf-attendance-panel__action">{action}</footer>}
  </section>;
}

export function AttendanceHistoryRow({ date, title, subtitle, state, trailing }: { date: string; title: string; subtitle?: string; state: 'present' | 'absent' | 'claimed' | 'none'; trailing?: ReactNode }) {
  const labels = { present: 'Присутствовал', absent: 'Отсутствовал', claimed: 'На проверке', none: 'Нет отметки' };
  return <div className="uf-attendance-history-row">
    <time className="uf-attendance-history-row__date">{date}</time>
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{subtitle && <span className="uf-card-row__meta">{subtitle}</span>}</span>
    {trailing ?? <span className={`uf-status-pill uf-status-pill--${state}`}>{labels[state]}</span>}
  </div>;
}

export function AttendanceSummary({ total, present, absent, pending, label = 'Посещаемость', children }: { total: number; present: number; absent: number; pending?: number; label?: string; children?: ReactNode }) {
  const rate = total > 0 ? Math.round((present / total) * 100) : 0;
  return <section className="uf-attendance-summary">
    <header><span>{label}</span><strong>{rate}%</strong></header>
    <div className="uf-attendance-summary__bar" role="img" aria-label={`${present} присутствий, ${absent} пропусков`}>
      <span className="uf-attendance-summary__present" style={{ width: `${rate}%` }} />
    </div>
    <div className="uf-attendance-summary__stats"><span>Было: {present}</span><span>Пропуски: {absent}</span>{pending !== undefined && <span>На проверке: {pending}</span>}</div>
    {children}
  </section>;
}

export function AttendanceDistribution({ values, className = '' }: { values: Array<{ label: string; value: number; color?: string }>; className?: string }) {
  const total = values.reduce((sum, item) => sum + item.value, 0);
  return <div className={['uf-attendance-distribution', className].filter(Boolean).join(' ')}>
    <div className="uf-attendance-distribution__bar" role="img" aria-label={values.map((item) => `${item.label}: ${item.value}`).join(', ')}>
      {values.map((item) => <span key={item.label} style={{ width: `${total ? (item.value / total) * 100 : 0}%`, backgroundColor: item.color }} />)}
    </div>
    <div className="uf-attendance-distribution__legend">{values.map((item) => <span key={item.label}><i style={{ backgroundColor: item.color }} />{item.label}: {item.value}</span>)}</div>
  </div>;
}
