import type { ChangeEvent, ReactNode, TextareaHTMLAttributes } from 'react';

export type AssignmentStatus = 'open' | 'submitted' | 'graded' | 'returned' | 'expired' | 'waiting';
export type AssignmentRowProps = {
  title: string;
  subtitle?: string;
  deadline?: string;
  type?: 'work' | 'test';
  status?: AssignmentStatus;
  score?: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
};

export function AssignmentRow({ title, subtitle, deadline, type = 'work', status = 'open', score, icon, trailing, onClick }: AssignmentRowProps) {
  const content = <>
    <span className="uf-artwork" aria-hidden="true">{icon}</span>
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{subtitle && <span className="uf-card-row__meta">{subtitle}</span>}{deadline && <span className="uf-card-row__meta">{deadline}</span>}</span>
    <span className={`uf-status-pill uf-status-pill--${status}`}>{score ?? statusLabel(status, type)}</span>
    {trailing && <span className="uf-card-row__trailing">{trailing}</span>}
  </>;
  if (onClick) return <button type="button" className={`uf-assignment-row uf-assignment-row--${type}`} onClick={onClick}>{content}</button>;
  return <article className={`uf-assignment-row uf-assignment-row--${type}`}>{content}</article>;
}

function statusLabel(status: AssignmentStatus, type: 'work' | 'test') {
  const labels: Record<AssignmentStatus, string> = {
    open: type === 'test' ? 'Тест' : 'К сдаче',
    submitted: 'На проверке',
    graded: 'Проверено',
    returned: 'Возвращено',
    expired: 'Срок вышел',
    waiting: 'Ожидает',
  };
  return labels[status];
}

export function AssignmentOverview({ title, description, due, status, children, actions }: { title: string; description?: string; due?: string; status?: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return <article className="uf-assignment-overview">
    <header className="uf-assignment-overview__header"><div><h2>{title}</h2>{due && <p>{due}</p>}</div>{status}</header>
    {description && <p className="uf-assignment-overview__description">{description}</p>}
    {children && <div className="uf-assignment-overview__body">{children}</div>}
    {actions && <footer className="uf-assignment-overview__actions">{actions}</footer>}
  </article>;
}

export function AssignmentDescription({ title = 'Описание задания', children }: { title?: string; children: ReactNode }) {
  return <section className="uf-assignment-description"><h3>{title}</h3><div>{children}</div></section>;
}

export function AssignmentMaterials({ title = 'Материалы', children }: { title?: string; children: ReactNode }) {
  return <section className="uf-assignment-materials"><h3>{title}</h3><div>{children}</div></section>;
}

export function FileUpload({ label = 'Прикрепить файл', hint, accept, disabled = false, onChange, className = '' }: { label?: string; hint?: string; accept?: string; disabled?: boolean; onChange?: (files: FileList | null) => void; className?: string }) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => onChange?.(event.currentTarget.files);
  return <label className={['uf-file-upload', disabled ? 'uf-file-upload--disabled' : '', className].filter(Boolean).join(' ')}>
    <input type="file" accept={accept} disabled={disabled} onChange={handleChange} />
    <span className="uf-file-upload__icon" aria-hidden="true">＋</span>
    <span className="uf-file-upload__copy"><strong>{label}</strong>{hint && <small>{hint}</small>}</span>
  </label>;
}

export function AttachmentRow({ name, description, icon, removeLabel = 'Удалить файл', onRemove }: { name: string; description?: string; icon?: ReactNode; removeLabel?: string; onRemove?: () => void }) {
  return <div className="uf-attachment-row">
    <span className="uf-attachment-row__icon" aria-hidden="true">{icon}</span>
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{name}</span>{description && <span className="uf-card-row__meta">{description}</span>}</span>
    {onRemove && <button className="uf-attachment-row__remove" type="button" onClick={onRemove} aria-label={removeLabel}>×</button>}
  </div>;
}

export function VariantOption({ title, description, selected, disabled, trailing, onSelect }: { title: string; description?: string; selected?: boolean; disabled?: boolean; trailing?: ReactNode; onSelect?: () => void }) {
  return <button className="uf-variant-option" type="button" aria-pressed={selected} disabled={disabled} onClick={onSelect}>
    <span className="uf-variant-option__radio" aria-hidden="true" />
    <span className="uf-card-row__copy"><span className="uf-card-row__title">{title}</span>{description && <span className="uf-card-row__meta">{description}</span>}</span>
    {trailing}
  </button>;
}

export function FeedbackPanel({ title = 'Комментарий преподавателя', children, tone = 'default' }: { title?: string; children: ReactNode; tone?: 'default' | 'success' | 'warning' | 'error' }) {
  return <section className={`uf-feedback-panel uf-feedback-panel--${tone}`}><h3>{title}</h3><div>{children}</div></section>;
}

export type SubmissionState = 'empty' | 'choose-variant' | 'ready' | 'submitted' | 'graded' | 'returned' | 'expired' | 'resubmission' | 'variant-selected';
export function SubmissionPanel({ state, title = 'Ваша работа', children, actions }: { state: SubmissionState; title?: string; children?: ReactNode; actions?: ReactNode }) {
  return <section className={`uf-submission-panel uf-submission-panel--${state}`}>
    <div className="uf-card__header"><h2 className="uf-card__title">{title}</h2><span className={`uf-status-pill uf-status-pill--${state}`}>{statusLabel(state === 'empty' || state === 'choose-variant' || state === 'ready' || state === 'variant-selected' || state === 'resubmission' ? 'open' : state, 'work')}</span></div>
    {children && <div className="uf-submission-panel__body">{children}</div>}
    {actions && <div className="uf-submission-panel__actions">{actions}</div>}
  </section>;
}

export function CommentField(props: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; supportingText?: string }) {
  const { label = 'Комментарий', supportingText, className = '', ...textareaProps } = props;
  return <label className="uf-comment-field"><span>{label}</span><textarea {...textareaProps} className={className} />{supportingText && <small>{supportingText}</small>}</label>;
}

export function GradeResult({ score, maximum, status, children }: { score?: string; maximum?: string; status?: string; children?: ReactNode }) {
  return <section className="uf-grade-result"><div><strong>{score}</strong>{maximum && <span> / {maximum}</span>}</div>{status && <span className="uf-grade-result__status">{status}</span>}{children}</section>;
}

export function GradeStatus({ label, tone = 'default' }: { label: string; tone?: 'default' | 'success' | 'warning' | 'error' }) {
  return <span className={`uf-grade-status uf-grade-status--${tone}`}>{label}</span>;
}
