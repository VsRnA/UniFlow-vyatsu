import type { ElementType, HTMLAttributes, ReactNode } from 'react';

export type TypographyVariant =
  | 'display' | 'h1' | 'h2' | 'h3' | 'h3-bold' | 'h4' | 'body-l' | 'button'
  | 'body-m' | 'body-s' | 'caption' | 'caption-medium' | 'caption-semibold' | 'mini' | 'mini-regular';

type TypographyProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  variant?: TypographyVariant;
  children: ReactNode;
};

export function Typography({ as: Element = 'p', variant = 'body-m', className = '', children, ...props }: TypographyProps) {
  return <Element {...props} className={['uf-type', `uf-type--${variant}`, className].filter(Boolean).join(' ')}>{children}</Element>;
}
