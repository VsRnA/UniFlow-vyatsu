import type { ReactNode } from 'react';

export function TestAnswer({ label, type = 'single', selected = false, disabled = false, onSelect }: { label: string; type?: 'single' | 'multiple'; selected?: boolean; disabled?: boolean; onSelect?: () => void }) {
  return <button type="button" className="uf-test-answer" aria-pressed={selected} disabled={disabled} onClick={onSelect}>
    <span className={`uf-test-answer__mark uf-test-answer__mark--${type}`} aria-hidden="true" />
    <span>{label}</span>
  </button>;
}

export function QuestionNumber({ number, state = 'unanswered', onClick }: { number: number; state?: 'unanswered' | 'current' | 'answered' | 'skipped'; onClick?: () => void }) {
  return <button type="button" className={`uf-question-number uf-question-number--${state}`} aria-current={state === 'current' ? 'step' : undefined} onClick={onClick}>{number}</button>;
}

export function AutosaveStatus({ state, children }: { state: 'saved' | 'saving' | 'offline' | 'syncing' | 'error'; children?: ReactNode }) {
  const copy = children ?? ({ saved: 'Сохранено', saving: 'Сохранение…', offline: 'Нет соединения', syncing: 'Синхронизация…', error: 'Не удалось сохранить' }[state]);
  return <span className={`uf-autosave uf-autosave--${state}`} role="status">{copy}</span>;
}

export function TestTimer({ time, urgency = 'normal' }: { time: string; urgency?: 'normal' | 'five-minutes' | 'one-minute' }) {
  return <span className={`uf-test-timer uf-test-timer--${urgency}`} role="timer">{time}</span>;
}

export function TestResult({ passed, title, description, score, actions }: { passed: boolean; title: string; description?: string; score?: string; actions?: ReactNode }) {
  return <article className={`uf-test-result ${passed ? 'uf-test-result--passed' : 'uf-test-result--failed'}`}>
    <span className="uf-test-result__icon" aria-hidden="true">{passed ? '✓' : '!'}</span>
    <h2>{title}</h2>
    {description && <p>{description}</p>}
    {score && <strong className="uf-test-result__score">{score}</strong>}
    {actions && <div className="uf-test-result__actions">{actions}</div>}
  </article>;
}

export function TestReview({ title, explanation, correct, children }: { title: string; explanation?: string; correct: boolean; children?: ReactNode }) {
  return <article className={`uf-test-review ${correct ? 'uf-test-review--correct' : 'uf-test-review--incorrect'}`}>
    <div className="uf-card__header"><h3 className="uf-card__title">{title}</h3><span>{correct ? 'Верно' : 'Ошибка'}</span></div>
    {children && <div className="uf-test-review__answer">{children}</div>}
    {explanation && <p>{explanation}</p>}
  </article>;
}

export function TestPrompt({ number, prompt, instruction }: { number?: number; prompt: string; instruction?: string }) {
  return <section className="uf-test-prompt">{number !== undefined && <span className="uf-test-prompt__number">Вопрос {number}</span>}<h2>{prompt}</h2>{instruction && <p>{instruction}</p>}</section>;
}

export function TestConditions({ title = 'Условия теста', items, children }: { title?: string; items?: Array<{ label: string; value: string }>; children?: ReactNode }) {
  return <section className="uf-test-conditions"><h2>{title}</h2>{items && <dl>{items.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>}{children}</section>;
}

export function TestConfirmation({ children, title = 'Подтверждение ответа' }: { children: ReactNode; title?: string }) {
  return <aside className="uf-test-confirmation"><strong>{title}</strong><div>{children}</div></aside>;
}
