import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { hasUnreadNotifications } from './api';

export const notificationsChanged = 'notifications-changed';

const unreadKey = ['notifications', 'unread'];

/** Whether there are unread notifications: checked every minute while the tab is visible, on focus, and when they change. */
export function useUnreadNotifications(userId: string | undefined) {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: [...unreadKey, userId],
    queryFn: hasUnreadNotifications,
    enabled: Boolean(userId),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: unreadKey });
    };
    window.addEventListener(notificationsChanged, refresh);
    return () => window.removeEventListener(notificationsChanged, refresh);
  }, [queryClient]);

  return Boolean(userId && data);
}
