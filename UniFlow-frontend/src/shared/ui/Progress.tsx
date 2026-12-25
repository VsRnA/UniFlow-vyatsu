type ProgressProps = {
  value: number;
  max?: number;
  label?: string;
  size?: 's' | 'm' | 'l';
  className?: string;
};

export function Progress({ value, max = 100, label, size = 'm', className = '' }: ProgressProps) {
  const boundedValue = Math.max(0, Math.min(value, max));
  const percentage = max > 0 ? (boundedValue / max) * 100 : 0;

  return (
    <div className={['uf-progress', `uf-progress--${size}`, className].filter(Boolean).join(' ')}>
      <div className="uf-progress__track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={boundedValue}>
        <div className="uf-progress__value" style={{ width: `${percentage}%` }} />
      </div>
      {label && <span className="uf-progress__label">{label}</span>}
    </div>
  );
}
