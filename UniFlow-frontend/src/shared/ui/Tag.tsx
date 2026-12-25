import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

type TagTone = 'default' | 'accent' | 'warning' | 'error' | 'success';
type TagBaseProps = {
  tone?: TagTone;
  size?: 'xsmall' | 'small';
  radius?: 'default' | 'full';
  behavior?: 'display' | 'selection';
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
};

type StaticTagProps = TagBaseProps & HTMLAttributes<HTMLSpanElement> & { as?: 'span' };
type SelectableTagProps = TagBaseProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & { as: 'button' };

export function Tag({
  as = 'span',
  behavior = 'display',
  children,
  className = '',
  iconLeft,
  iconRight,
  radius = 'default',
  size = 'xsmall',
  tone = 'default',
  ...props
}: StaticTagProps | SelectableTagProps) {
  const tagClassName = [
    'uf-tag',
    `uf-tag--${size}`,
    `uf-tag--${tone}`,
    radius === 'full' ? 'uf-tag--full' : '',
    behavior === 'display' ? 'uf-tag--display' : 'uf-tag--selectable',
    className,
  ].filter(Boolean).join(' ');

  if (as === 'button') {
    const { as: _as, ...buttonProps } = props as SelectableTagProps;
    return <button {...buttonProps} type="button" className={tagClassName}>{iconLeft}{children}{iconRight}</button>;
  }

  const { as: _as, ...spanProps } = props as StaticTagProps;
  return <span {...spanProps} className={tagClassName}>{iconLeft}{children}{iconRight}</span>;
}
