import type { ReactNode } from 'react';
import './Loading.css';

/** A status line with a spinner, for anything that's loading. */
export function Loading({
  children = 'Loading…',
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <p className={`loading-state${className ? ` ${className}` : ''}`} role="status">
      <span className="loading-spinner" aria-hidden="true" />
      {children}
    </p>
  );
}
