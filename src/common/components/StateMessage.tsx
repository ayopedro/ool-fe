import type { ReactNode } from 'react';
import { CircleAlert, Inbox, RotateCw, type LucideIcon } from 'lucide-react';
import './StateMessage.css';

type Shared = {
  /** What this is about, in a few words. */
  title?: ReactNode;
  /** Why, or what will show here. */
  children?: ReactNode;
  /**
   * `block` (the default) fills a section with the message centred in a
   * dashed frame; `inline` is one quiet line for a small panel or a list.
   */
  size?: 'block' | 'inline';
  className?: string;
};

function classes(kind: string, size: Shared['size'], className?: string) {
  return ['state', `state-${kind}`, size === 'inline' && 'state-inline', className]
    .filter(Boolean)
    .join(' ');
}

/**
 * Nothing here yet. Say what will appear, and give the next step when there
 * is one (`action`), so nobody has to guess.
 */
export function EmptyState({
  title,
  children,
  action,
  icon: Icon = Inbox,
  size = 'block',
  className,
}: Shared & { action?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className={classes('empty', size, className)}>
      <Icon className="state-icon" size={size === 'inline' ? 20 : 24} aria-hidden="true" />
      <div className="state-text">
        {title && <p className="state-title">{title}</p>}
        {children && <div className="state-body">{children}</div>}
      </div>
      {action && <div className="state-action">{action}</div>}
    </div>
  );
}

/**
 * Something failed. Say what (`title`) and why (`children`, usually the
 * error message), and offer one obvious way out: Try again.
 */
export function ErrorState({
  title,
  children,
  onRetry,
  retryLabel = 'Try again',
  action,
  size = 'block',
  className,
}: Shared & { onRetry?: () => void; retryLabel?: string; action?: ReactNode }) {
  // With no title, a plain message is the title ("The overview could not be
  // loaded"), so it isn't hidden under a generic "Something went wrong".
  const plain = typeof children === 'string' ? children.trim() : null;
  const heading = title ?? (plain ? plain.replace(/\.$/, '') : 'Something went wrong');
  // A generic message under a generic title says the same thing twice.
  const detail =
    (title === undefined && plain) || (plain && /^something went wrong/i.test(plain))
      ? null
      : children;
  return (
    <div className={classes('error', size, className)} role="alert">
      <CircleAlert className="state-icon" size={size === 'inline' ? 20 : 24} aria-hidden="true" />
      <div className="state-text">
        <p className="state-title">{heading}</p>
        {detail && <div className="state-body">{detail}</div>}
      </div>
      {(onRetry || action) && (
        <div className="state-action">
          {onRetry && (
            <button className="btn btn-small btn-ghost" type="button" onClick={onRetry}>
              <RotateCw size={16} aria-hidden="true" />
              {retryLabel}
            </button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
