import { Check } from 'lucide-react';
import type { Notification } from '../../../common/notifications/api/types';
import { NotificationTarget } from './NotificationTarget';

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

/** One notification in the list. Opening its link marks it as read without a separate step. */
export function NotificationItem({
  item,
  disabled,
  onMarkRead,
}: {
  item: Notification;
  disabled: boolean;
  onMarkRead: (quiet: boolean) => void;
}) {
  return (
    <article className={`notification-item${item.readAt ? '' : ' is-unread'}`}>
      <div className="notification-item-top">
        <div className="notification-meta">
          <span>{item.readAt ? 'Read' : 'Unread'}</span>
          <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
        </div>
        {!item.readAt && (
          <button
            className="notification-read"
            type="button"
            disabled={disabled}
            onClick={() => onMarkRead(false)}
            aria-label={`Mark ${item.title} as read`}
            title="Mark as read"
          >
            <Check size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <h3>{item.title}</h3>
      <p>{item.body}</p>
      <div className="notification-actions">
        <NotificationTarget
          target={item.target}
          type={item.type}
          onOpen={item.readAt ? undefined : () => onMarkRead(true)}
        />
      </div>
    </article>
  );
}
