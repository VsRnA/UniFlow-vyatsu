type ScoreProps = {
  value: number;
  subject?: string;
  size?: 'big' | 'mini';
  className?: string;
};

export function Score({ value, subject, size = 'big', className = '' }: ScoreProps) {
  const roundedValue = Math.round(value);
  return (
    <span className={['uf-score', `uf-score--${size}`, `uf-score--${roundedValue}`, className].filter(Boolean).join(' ')}>
      {subject && <span className="uf-score__subject">{subject}</span>}
      <span className="uf-score__value">{value}</span>
    </span>
  );
}
