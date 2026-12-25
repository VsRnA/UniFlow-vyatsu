import type { HTMLAttributes, ReactNode } from 'react';

type ListItemProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  selected?: boolean;
  interactive?: boolean;
};

export function ListItem({
  className = '',
  description,
  interactive = false,
  leading,
  selected = false,
  title,
  trailing,
  ...props
}: ListItemProps) {
  return (
    <div {...props} className={[
      'uf-list-item',
      interactive ? 'uf-list-item--interactive' : '',
      selected ? 'uf-list-item--selected' : '',
      className,
    ].filter(Boolean).join(' ')}>
      {leading && <span className="uf-list-item__leading">{leading}</span>}
      <span className="uf-list-item__copy">
        <span className="uf-list-item__title">{title}</span>
        {description && <span className="uf-list-item__description">{description}</span>}
      </span>
      {trailing && <span className="uf-list-item__trailing">{trailing}</span>}
    </div>
  );
}
