import type { ElementType, HTMLAttributes, ReactNode } from 'react';

type SurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  children: ReactNode;
};

export function Surface({ as: Element = 'div', children, className = '', ...props }: SurfaceProps) {
  return <Element {...props} className={['uf-surface', className].filter(Boolean).join(' ')}>{children}</Element>;
}

export function Divider({ className = '', ...props }: HTMLAttributes<HTMLHRElement>) {
  return <hr {...props} className={['uf-divider', className].filter(Boolean).join(' ')} />;
}
