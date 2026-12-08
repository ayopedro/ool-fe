import { useEffect, useRef, useState } from 'react';
import { Loading } from '../components/Loading';
import { Link } from 'react-router-dom';
import { Check, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../auth/useAuth';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../notifications/api';
import type { Notification, NotificationStatus } from '../notifications/api';
import {
  notificationsChanged,
  useUnreadNotifications,
} from '../notifications/useUnreadNotifications';
import { feedPostLink } from '../feed/api';
import './Notifications.css';

function message(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}

export function NotificationTarget({
  target,
  type,
  onOpen,
}: {
  target: Notification['target'];
  type?: Notification['type'];
  onOpen?: () => void;
}) {
  // Comments and mentions open the post itself, with its comments, on the feed.
  if (
    target.id &&
    (type === 'COMMENT' || type === 'MENTION') &&
    (target.kind === 'ANNOUNCEMENT' ||
      target.kind === 'RECOGNITION' ||
      target.kind === 'MEMBER_POST')
  ) {
    return (
      <Link onClick={onOpen} to={feedPostLink(target.kind, target.id)}>
        View post →
      </Link>
    );
  }
  if (target.kind === 'FELLOWSHIP_POST' && target.fellowshipId) {
    return (
      <Link onClick={onOpen} to={`/fellowships/${encodeURIComponent(target.fellowshipId)}`}>
        Visit fellowship wall →
      </Link>
    );
  }
  if (!target.id) return null;
  if (target.kind === 'QUESTION')
    return type === 'QUESTION_ASKED' ? (
      <Link onClick={onOpen} to="/portal/question-bank">
        Open the question bank →
      </Link>
    ) : (
      <Link onClick={onOpen} to="/portal/ask">
        See the answer →
      </Link>
    );
  if (target.kind === 'EVENT')
    return (
      <Link onClick={onOpen} to={`/events/${encodeURIComponent(target.id)}`}>
        View event →
      </Link>
    );
  if (target.kind === 'ANNOUNCEMENT')
    return (
      <Link onClick={onOpen} to={`/announcements/${encodeURIComponent(target.id)}`}>
        View announcement →
      </Link>
    );
  if (target.kind === 'GROUP')
    return (
      <Link onClick={onOpen} to={`/portal/groups/${encodeURIComponent(target.id)}`}>
        View group →
      </Link>
    );
  if (target.kind === 'FELLOWSHIP')
    return (
      <Link onClick={onOpen} to={`/portal/fellowships/${encodeURIComponent(target.id)}`}>
        View fellowship →
      </Link>
    );
  if (target.kind === 'DEPARTMENT' || target.kind === 'DEPARTMENT_POST')
    return (
      <Link onClick={onOpen} to={`/portal/departments/${encodeURIComponent(target.id)}`}>
        Open department wall →
      </Link>
    );
  if (target.kind === 'RECOGNITION')
    return (
      <Link onClick={onOpen} to={`/portal/recognitions/${encodeURIComponent(target.id)}`}>
        View recognition →
      </Link>
    );
  if (target.kind === 'MEMBER_POST')
    return (
      <Link onClick={onOpen} to={feedPostLink('MEMBER_POST', target.id)}>
        View post →
      </Link>
    );
  if (target.kind === 'REPORT')
    return (
      <Link onClick={onOpen} to="/admin/reports">
        Review →
      </Link>
    );
  if (target.kind === 'NEWCOMER')
    return (
      <Link onClick={onOpen} to={`/admin/new-members?open=${encodeURIComponent(target.id)}`}>
        Follow up →
      </Link>
    );
  return null;
}

export function Notifications() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const [items, setItems] = useState<Notification[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState<'all' | NotificationStatus>('all');
  const hasUnread = useUnreadNotifications(user?.id);
  const version = useRef(0);
  const status = tab === 'all' ? undefined : tab;

  useEffect(() => {
    const current = ++version.current;
    setItems([]);
    setCursor(null);
    setListError(null);
    setMoreError(null);
    setBusy(null);
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getNotifications(undefined, status)
      .then((page) => {
        if (version.current === current) {
          setItems(page.items);
          setCursor(page.nextCursor);
        }
      })
      .catch((failure: unknown) => {
        if (version.current === current)
          setListError(message(failure, 'Notifications could not be loaded.'));
      })
      .finally(() => {
        if (version.current === current) setLoading(false);
      });
    return () => {
      version.current += 1;
    };
  }, [user, attempt, status]);

  async function loadMore() {
    if (!cursor || busy) return;
    const current = version.current;
    setBusy('more');
    setMoreError(null);
    try {
      const page = await getNotifications(cursor, status);
      if (version.current === current) {
        setItems((previous) => [...previous, ...page.items]);
        setCursor(page.nextCursor);
      }
    } catch (failure) {
      if (version.current === current)
        setMoreError(message(failure, 'More notifications could not be loaded.'));
    } finally {
      if (version.current === current) setBusy(null);
    }
  }

  /** Marks one notification as read. Opening its link does this quietly, without blocking navigation. */
  async function markRead(id: string, quiet = false) {
    if (busy && !quiet) return;
    const current = version.current;
    if (!quiet) setBusy(id);
    setMoreError(null);
    try {
      const updated = await markNotificationRead(id);
      if (version.current === current) {
        setItems((previous) =>
          status === 'unread'
            ? previous.filter((item) => item.id !== id)
            : previous.map((item) => (item.id === id ? updated : item)),
        );
        window.dispatchEvent(new Event(notificationsChanged));
      }
    } catch (failure) {
      if (version.current === current && !quiet)
        toast.error(message(failure, 'Notification could not be marked as read.'));
    } finally {
      if (version.current === current && !quiet) setBusy(null);
    }
  }

  async function markAllRead() {
    if (busy) return;
    const current = version.current;
    setBusy('all');
    setMoreError(null);
    let updatedCount = 0;
    try {
      await markAllNotificationsRead(
        (updated) => {
          updatedCount += 1;
          setItems((previous) =>
            status === 'unread'
              ? previous.filter((existing) => existing.id !== updated.id)
              : previous.map((existing) => (existing.id === updated.id ? updated : existing)),
          );
        },
        () => version.current === current,
      );
      if (version.current === current)
        toast.success(
          updatedCount ? 'All notifications marked as read.' : 'No unread notifications.',
        );
    } catch (failure) {
      if (version.current === current) {
        const detail = message(
          failure,
          'Notifications could not be marked as read. Please try again.',
        );
        toast.error(updatedCount ? `Some notifications were marked as read. ${detail}` : detail);
      }
    } finally {
      if (version.current === current) {
        if (updatedCount) window.dispatchEvent(new Event(notificationsChanged));
        setBusy(null);
      }
    }
  }

  return (
    <div className="notifications">
      <header className="notifications-header">
        <h1>Notifications</h1>
        <p>Church updates and news from your fellowships, in one place.</p>
      </header>
      {authLoading ? (
        <Loading>Checking your session…</Loading>
      ) : authError ? (
        <p className="notifications-error" role="alert">
          {authError}
        </p>
      ) : !user ? null : (
        <div className="notifications-layout">
          <section aria-labelledby="notifications-recent">
            <div className="notifications-section-heading">
              <h2 id="notifications-recent">Recent activity</h2>
              {!loading && !listError && (
                <button
                  className="notifications-mark-all"
                  type="button"
                  disabled={busy !== null || (!hasUnread && !items.some((item) => !item.readAt))}
                  title={
                    hasUnread || items.some((item) => !item.readAt)
                      ? undefined
                      : 'No unread notifications'
                  }
                  onClick={markAllRead}
                >
                  <CheckCheck size={17} aria-hidden="true" />
                  {busy === 'all' ? 'Marking as read…' : 'Mark all as read'}
                </button>
              )}
            </div>
            <div className="notifications-tabs" role="tablist" aria-label="Filter notifications">
              {(['all', 'unread', 'read'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  onClick={() => setTab(value)}
                >
                  {value === 'all' ? 'All' : value === 'unread' ? 'Unread' : 'Read'}
                  {value === 'unread' && hasUnread && (
                    <span className="notifications-tab-dot" aria-label="(new)" />
                  )}
                </button>
              ))}
            </div>
            {loading ? (
              <Loading>Loading notifications…</Loading>
            ) : listError ? (
              <div className="notifications-state" role="alert">
                <p>{listError}</p>
                <button type="button" onClick={() => setAttempt((value) => value + 1)}>
                  Try again
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="notifications-state">
                {tab === 'read' ? (
                  <>
                    <h3>Nothing read yet</h3>
                    <p>Notifications you have read will appear here.</p>
                  </>
                ) : (
                  <>
                    <h3>You’re all caught up</h3>
                    <p>New notifications will appear here.</p>
                  </>
                )}
              </div>
            ) : (
              <div className="notifications-list">
                {items.map((item) => (
                  <article
                    className={`notification-item${item.readAt ? '' : ' is-unread'}`}
                    key={item.id}
                  >
                    <div className="notification-item-top">
                      <div className="notification-meta">
                        <span>{item.readAt ? 'Read' : 'Unread'}</span>
                        <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
                      </div>
                      {!item.readAt && (
                        <button
                          className="notification-read"
                          type="button"
                          disabled={busy !== null}
                          onClick={() => markRead(item.id)}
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
                        onOpen={
                          item.readAt
                            ? undefined
                            : () => {
                                void markRead(item.id, true);
                              }
                        }
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}
            {moreError && (
              <p className="notifications-error" role="alert">
                {moreError}
              </p>
            )}
            {cursor && !listError && (
              <button
                className="notifications-more"
                type="button"
                disabled={busy !== null}
                onClick={loadMore}
              >
                {busy === 'more' ? 'Loading…' : 'Load more'}
              </button>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
