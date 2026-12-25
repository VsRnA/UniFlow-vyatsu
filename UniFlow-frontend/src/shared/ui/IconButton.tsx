import type { ButtonHTMLAttributes, ReactNode } from 'react';

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  label: string;
  size?: 's' | 'm';
  children: ReactNode;
};

export function IconButton({ children, className = '', label, size = 'm', type = 'button', ...props }: IconButtonProps) {
  return (
    <button {...props} type={type} className={['uf-icon-button', `uf-icon-button--${size}`, className].filter(Boolean).join(' ')} aria-label={label}>
      {children}
    </button>
  );
}
