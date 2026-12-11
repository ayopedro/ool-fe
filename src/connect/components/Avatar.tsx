import type { CSSProperties } from 'react';
import './Avatar.css';

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || '?'
  );
}

/**
 * Someone's profile photo, or their initials when they haven't added one. Takes the look of the
 * place it's used through `className`.
 */
export function Avatar({
  name,
  photoUrl,
  className,
  style,
  initials,
}: {
  name: string;
  photoUrl?: string | null;
  className: string;
  style?: CSSProperties;
  initials?: string;
}) {
  if (photoUrl)
    return (
      <span className={`${className} avatar-photo`} aria-hidden="true">
        <img src={photoUrl} alt="" loading="lazy" decoding="async" />
      </span>
    );
  return (
    <span className={className} style={style} aria-hidden="true">
      {initials ?? initialsOf(name)}
    </span>
  );
}
