import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'primary-text' | 'secondary-text' | 'dark';
type ButtonSize = 's' | 'm' | 'l';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  state?: 'default' | 'error';
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
};

export function Button({
  children,
  className = '',
  disabled = false,
  iconLeft,
  iconRight,
  loading = false,
  size = 'm',
  state = 'default',
  variant = 'primary',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const buttonClassName = [
    'uf-button',
    `uf-button--${size}`,
    `uf-button--${variant}`,
    state === 'error' ? 'uf-button--error' : '',
    loading ? 'uf-button--loading' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button {...props} className={buttonClassName} disabled={isDisabled} aria-busy={loading || undefined}>
      <span className="uf-button__content">
        {loading ? <span className="uf-button__spinner" aria-hidden="true" /> : iconLeft}
        {loading ? <span className="uf-button__loading-label">{children}</span> : children}
        {!loading && iconRight}
      </span>
    </button>
  );
}
