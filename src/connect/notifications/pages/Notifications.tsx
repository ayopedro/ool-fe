import { useEffect, useRef, useState } from 'react';
import { CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../common/auth/useAuth';
import { Loading } from '../../../common/components/Loading';
import { errorMessage } from '../../../common/lib/errors';
import type { NotificationStatus } from '../../../common/notifications/api/types';
import { NotificationItem } from '../components/NotificationItem';
import { useMarkAllNotificationsRead, useMarkNotificationRead } from '../mutations';
import { useNotificationList, useUnreadNotifications } from '../queries';
import './Notifications.css';

type Tab = 'all' | NotificationStatus;
const tabs: { value: Tab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
];

export function Notifications() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const [moreError, setMoreError] = useState<string | null>(null);
  // What is under way: 'more', 'all', or the ID of the notification being marked as read.
  const [busy, setBusy] = useState<string | null>(null);
  const finish = (task: string) => setBusy((current) => (current === task ? null : current));
  const [tab, setTab] = useState<Tab>('all');
  const hasUnread = useUnreadNotifications(user?.id);
  const status = tab === 'all' ? undefined : tab;
  const list = useNotificationList(user?.id, status);
  const markOne = useMarkNotificationRead(user?.id, status);
  const markAll = useMarkAllNotificationsRead(user?.id, status);
  const items = list.items ?? [];
  const loading = Boolean(user) && list.items === null && !list.error;
  const anyUnread = hasUnread || items.some((item) => !item.readAt);

  // Work still under way for another person or tab must not touch this one.
  const version = useRef(0);
  useEffect(
    () => () => {
      version.current += 1;
    },
    [user?.id, status],
  );

  async function loadMore() {
    if (busy) return;
    const current = version.current;
    setBusy('more');
    setMoreError(null);
    const failure = await list.loadMore('More notifications could not be loaded.');
    finish('more');
    if (version.current === current) setMoreError(failure);
  }

  /** Marks one notification as read. Opening its link does this quietly, without blocking navigation. */
  async function markRead(id: string, quiet: boolean) {
    if (busy && !quiet) return;
    const current = version.current;
    if (!quiet) setBusy(id);
    setMoreError(null);
    try {
      await markOne.mutateAsync(id);
    } catch (failure) {
      if (version.current === current && !quiet)
        toast.error(errorMessage(failure, 'Notification could not be marked as read.'));
    } finally {
      if (!quiet) finish(id);
    }
  }

  async function markAllRead() {
    if (busy) return;
    const current = version.current;
    setBusy('all');
    setMoreError(null);
    const { updated, failure } = await markAll.mutateAsync(() => version.current === current);
    finish('all');
    if (version.current !== current) return;
    if (!failure) {
      toast.success(updated ? 'All notifications marked as read.' : 'No unread notifications.');
      return;
    }
    const detail = errorMessage(
      failure,
      'Notifications could not be marked as read. Please try again.',
    );
    toast.error(updated ? `Some notifications were marked as read. ${detail}` : detail);
  }

  function chooseTab(value: Tab) {
    setTab(value);
    setMoreError(null);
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
              {!loading && !list.error && (
                <button
                  className="notifications-mark-all"
                  type="button"
                  disabled={busy !== null || !anyUnread}
                  title={anyUnread ? undefined : 'No unread notifications'}
                  onClick={markAllRead}
                >
                  <CheckCheck size={17} aria-hidden="true" />
                  {busy === 'all' ? 'Marking as read…' : 'Mark all as read'}
                </button>
              )}
            </div>
            <div className="notifications-tabs" role="tablist" aria-label="Filter notifications">
              {tabs.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  onClick={() => chooseTab(value)}
                >
                  {label}
                  {value === 'unread' && hasUnread && (
                    <span className="notifications-tab-dot" aria-label="(new)" />
                  )}
                </button>
              ))}
            </div>
            {loading ? (
              <Loading>Loading notifications…</Loading>
            ) : list.error ? (
              <div className="notifications-state" role="alert">
                <p>{list.error}</p>
                <button type="button" onClick={list.reload}>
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
                    <h3>You&rsquo;re all caught up</h3>
                    <p>New notifications will appear here.</p>
                  </>
                )}
              </div>
            ) : (
              <div className="notifications-list">
                {items.map((item) => (
                  <NotificationItem
                    key={item.id}
                    item={item}
                    disabled={busy !== null}
                    onMarkRead={(quiet) => {
                      void markRead(item.id, quiet);
                    }}
                  />
                ))}
              </div>
            )}
            {moreError && (
              <p className="notifications-error" role="alert">
                {moreError}
              </p>
            )}
            {list.hasMore && !list.error && (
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
