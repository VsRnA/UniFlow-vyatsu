import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type AppRole = 'Student' | 'Teacher';

export type NavigationLink = {
  id: string;
  label: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  group?: string;
};

type NavigationItemProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  label: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  selected?: boolean;
};

export function NavigationItem({ label, icon, trailing, selected = false, className = '', type = 'button', ...props }: NavigationItemProps) {
  return (
    <button {...props} type={type} className={['uf-navigation-item', selected ? 'uf-navigation-item--selected' : '', className].filter(Boolean).join(' ')} aria-current={selected ? 'page' : undefined}>
      {icon && <span className="uf-navigation-item__icon" aria-hidden="true">{icon}</span>}
      <span className="uf-navigation-item__label">{label}</span>
      {trailing && <span className="uf-navigation-item__trailing">{trailing}</span>}
    </button>
  );
}

type NavigationAccountProps = {
  name?: string;
  role: AppRole;
  icon?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  className?: string;
};

export function NavigationAccount({ name = 'Мой профиль', role, icon, trailing, onClick, className = '' }: NavigationAccountProps) {
  return (
    <button type="button" className={['uf-nav-account', className].filter(Boolean).join(' ')} onClick={onClick}>
      <span className="uf-nav-account__icon" aria-hidden="true">{icon}</span>
      <span className="uf-nav-account__copy">
        <span className="uf-nav-account__name">{name}</span>
        <span className="uf-nav-account__role">{role === 'Teacher' ? 'Преподаватель' : 'Студент'}</span>
      </span>
      {trailing}
    </button>
  );
}

type NavigationSidebarProps = {
  role: AppRole;
  groups: Array<{ title?: string; items: NavigationLink[] }>;
  selectedId: string;
  account?: ReactNode;
  brand?: string;
  onSelect: (id: string) => void;
  className?: string;
};

export function NavigationSidebar({ role, groups, selectedId, account, brand = 'UniFlow', onSelect, className = '' }: NavigationSidebarProps) {
  return (
    <aside className={['uf-navigation-sidebar', className].filter(Boolean).join(' ')}>
      <div className="uf-navigation-sidebar__brand">{brand}</div>
      <div className="uf-navigation-sidebar__caption">ВятГУ · {role === 'Teacher' ? 'Преподаватель' : 'Студент'}</div>
      <nav aria-label="Основная навигация">
        {groups.map((group, groupIndex) => (
          <div className="uf-navigation-sidebar__group" key={group.title ?? groupIndex}>
            {group.title && <p className="uf-navigation-sidebar__group-title">{group.title}</p>}
            {group.items.map((item) => (
              <NavigationItem
                key={item.id}
                label={item.label}
                icon={item.icon}
                trailing={item.trailing}
                selected={selectedId === item.id}
                onClick={() => onSelect(item.id)}
              />
            ))}
          </div>
        ))}
      </nav>
      <span className="uf-navigation-sidebar__spacer" />
      {account && <div className="uf-navigation-sidebar__account">{account}</div>}
    </aside>
  );
}

type NavigationHeaderProps = {
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  centered?: boolean;
  children?: ReactNode;
  className?: string;
};

export function NavigationHeader({ title, leading, trailing, centered = false, children, className = '' }: NavigationHeaderProps) {
  return (
    <header className={['uf-navigation-header', centered ? 'uf-navigation-header--center' : '', className].filter(Boolean).join(' ')}>
      {leading && <div className="uf-navigation-header__side">{leading}</div>}
      {title && <h1 className="uf-navigation-header__title">{title}</h1>}
      {children && <div className="uf-navigation-header__actions">{children}</div>}
      {trailing && <div className="uf-navigation-header__side">{trailing}</div>}
    </header>
  );
}

type DesktopHeaderProps = {
  title: string;
  search?: ReactNode;
  assistant?: ReactNode;
  notifications?: ReactNode;
  className?: string;
};

export function DesktopHeader({ title, search, assistant, notifications, className = '' }: DesktopHeaderProps) {
  return (
    <header className={['uf-navigation-header', className].filter(Boolean).join(' ')}>
      <h1 className="uf-navigation-header__title">{title}</h1>
      <div className="uf-navigation-header__actions">
        {search && <div className="uf-navigation-header__search">{search}</div>}
        {assistant}
        {notifications}
      </div>
    </header>
  );
}

type RoleSwitcherProps = {
  availableRoles: AppRole[];
  currentRole: AppRole;
  onRoleChange: (role: AppRole) => void;
  title?: string;
  className?: string;
};

export function RoleSwitcher({ availableRoles, currentRole, onRoleChange, title = 'Переключить роль', className = '' }: RoleSwitcherProps) {
  if (availableRoles.length < 2) return null;

  return (
    <div className={['uf-role-switcher', className].filter(Boolean).join(' ')} role="radiogroup" aria-label={title}>
      <h2 className="uf-role-switcher__title">{title}</h2>
      {availableRoles.map((role) => (
        <button
          key={role}
          className="uf-role-switcher__option"
          type="button"
          role="radio"
          aria-checked={currentRole === role}
          onClick={() => onRoleChange(role)}
        >
          <span>{role === 'Teacher' ? 'Преподаватель' : 'Студент'}</span>
          {currentRole === role && <span className="uf-role-switcher__active">Активна</span>}
        </button>
      ))}
    </div>
  );
}

type BottomNavigationProps = {
  items: NavigationLink[];
  selectedId: string;
  onSelect: (id: string) => void;
  className?: string;
};

export function BottomNavigation({ items, selectedId, onSelect, className = '' }: BottomNavigationProps) {
  return (
    <nav className={['uf-bottom-navigation', className].filter(Boolean).join(' ')} aria-label="Основная навигация">
      {items.map((item) => (
        <button key={item.id} className="uf-bottom-navigation__item" type="button" aria-current={selectedId === item.id ? 'page' : undefined} onClick={() => onSelect(item.id)}>
          {item.icon && <span className="uf-bottom-navigation__icon" aria-hidden="true">{item.icon}</span>}
          <span className="uf-bottom-navigation__label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

type ToolbarProps = {
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function Toolbar({ title, leading, trailing, children, className = '' }: ToolbarProps) {
  return (
    <section className={['uf-toolbar', className].filter(Boolean).join(' ')}>
      <div className="uf-toolbar__grabber-wrap" aria-hidden="true"><span className="uf-toolbar__grabber" /></div>
      <div className="uf-toolbar__row">
        {leading}
        {title && <h2 className="uf-toolbar__title">{title}</h2>}
        {trailing}
      </div>
      {children}
    </section>
  );
}
