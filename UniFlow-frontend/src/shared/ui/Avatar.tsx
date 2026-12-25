import type { ImgHTMLAttributes } from 'react';

type AvatarSize = 'xs' | 's' | 'm' | '3xl';
export type AvatarProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'alt'> & {
  name: string;
  size?: AvatarSize;
};

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toLocaleUpperCase();
}

export function Avatar({ name, size = 'm', src, ...props }: AvatarProps) {
  return (
    <span className={`uf-avatar uf-avatar--${size}`} role="img" aria-label={name}>
      {src ? <img {...props} src={src} alt="" /> : getInitials(name)}
    </span>
  );
}
