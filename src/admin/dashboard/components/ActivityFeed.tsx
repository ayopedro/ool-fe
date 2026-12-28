import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ACTIONS, MARKS, SELF, guess } from '../activityActions';
import { pageName } from '../activityPages';
import type { ActivityItem } from '../activityActions';
import './ActivityFeed.css';
import { EmptyState } from '../../../common/components/StateMessage';

export type { ActivityItem } from '../activityActions';

/** "1 Dec at 20:27", "Today at 20:27", or "3 Nov 2025 at 09:10" for earlier years. */
function stamp(value: string) {
  const date = new Date(value);
  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86_400_000);
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const day = sameDay(date, today)
    ? 'Today'
    : sameDay(date, yesterday)
      ? 'Yesterday'
      : new Intl.DateTimeFormat('en-GB', {
          day: 'numeric',
          month: 'short',
          ...(date.getFullYear() !== today.getFullYear() && {
            year: 'numeric',
          }),
        }).format(date);
  return (
    <>
      <strong>{day}</strong> at {time}
    </>
  );
}

const initials = (name: string) =>
  name.includes('@')
    ? name.charAt(0).toUpperCase()
    : name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');

/** Recent admin and member activity, as sentences. */
/**
 * Recent admin and member activity, as sentences. With onPerson, each name is a button that
 * shows just that person's activity.
 */
export function ActivityFeed({
  items,
  empty = 'No recent activity.',
  onPerson,
}: {
  items: ActivityItem[];
  empty?: string;
  onPerson?: (item: ActivityItem) => void;
}) {
  if (!items.length) return <EmptyState size="inline">{empty}</EmptyState>;
  return (
    <ol className="activity-feed">
      {items.map((item) => {
        const kind = ACTIONS[item.action] ?? guess(item.action);
        const Icon = kind.icon;
        const Mark = MARKS[kind.mark].icon;
        const raw = !SELF.has(item.action) && item.target ? item.target : null;
        const target = raw && item.action === 'page_view' ? pageName(raw) : raw;
        const actor =
          onPerson && item.userId ? (
            <button
              className="activity-person"
              type="button"
              title={`Show only what ${item.actor} did`}
              onClick={() => onPerson(item)}
            >
              {item.actor}
            </button>
          ) : (
            item.actor
          );
        const sentence: ReactNode = target ? (
          <>
            {actor} {kind.named} <strong>{target}</strong>
          </>
        ) : (
          <>
            {actor} {kind.unnamed}
          </>
        );
        return (
          <li key={item.id} className={kind.mark === 'fail' ? 'is-problem' : undefined}>
            <span className="activity-icon" aria-hidden="true">
              <Icon size={20} />
              <span className={`activity-mark is-${kind.mark}`}>
                <Mark size={12} strokeWidth={3} />
              </span>
            </span>
            <div className="activity-body">
              <p className="activity-meta">
                <time
                  dateTime={item.createdAt}
                  title={new Date(item.createdAt).toLocaleString('en-GB')}
                >
                  {stamp(item.createdAt)}
                </time>
                <span className="activity-avatar" aria-hidden="true" title={item.actor}>
                  {initials(item.actor)}
                </span>
                <span className="sr-only">{MARKS[kind.mark].label}</span>
              </p>
              <p className="activity-text">{sentence}</p>
            </div>
            {item.href && (
              <Link
                className="activity-open"
                to={item.href}
                aria-label={`Open: ${item.target ?? item.action}`}
              >
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}
