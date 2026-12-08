import { useEffect, useState } from 'react';
import { hasUnreadNotifications } from './api';

export const notificationsChanged = 'notifications-changed';

export function useUnreadNotifications(userId: string | undefined) {
  const [result, setResult] = useState<{
    userId: string;
    unread: boolean;
  } | null>(null);

  useEffect(() => {
    if (!userId) return;
    const currentUserId = userId;
    let active = true;
    let version = 0;

    function refresh() {
      const current = ++version;
      hasUnreadNotifications()
        .then((unread) => {
          if (active && current === version) setResult({ userId: currentUserId, unread });
        })
        .catch((error: unknown) => {
          if (active && current === version)
            console.error('Could not check unread notifications.', error);
        });
    }

    function refreshWhenVisible() {
      if (document.visibilityState === 'visible') refresh();
    }

    refresh();
    const interval = window.setInterval(refreshWhenVisible, 60_000);
    window.addEventListener('focus', refreshWhenVisible);
    window.addEventListener(notificationsChanged, refresh);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', refreshWhenVisible);
      window.removeEventListener(notificationsChanged, refresh);
    };
  }, [userId]);

  return result !== null && result.userId === userId && result.unread;
}
