import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLoad } from '../../common/hooks/useLoad';
import { usePagedList } from '../../common/hooks/usePagedList';
import { getEmailPreferences } from '../../common/notifications/api/emails';
import {
  getNotificationFellowships,
  getNotificationPreferences,
  getNotifications,
  hasUnreadNotifications,
} from './api/notifications';
import type { NotificationStatus } from '../../common/notifications/api/types';

/** Every cache key for notifications, in one place, so mutations update the right entries. */
export const notificationKeys = {
  all: ['notifications'] as const,
  lists: ['notifications', 'list'] as const,
  list: (userId: string | undefined, status: NotificationStatus | undefined) =>
    [...notificationKeys.lists, userId, status ?? 'all'] as const,
  unread: ['notifications', 'unread'] as const,
  preferences: ['notifications', 'preferences'] as const,
  fellowships: ['notifications', 'fellowships'] as const,
  email: ['email-preferences'] as const,
};

/** Fired on window when notifications are read elsewhere, so the unread dot can catch up. */
export const notificationsChanged = 'notifications-changed';

/** One person's notifications, newest first, a page at a time. */
export function useNotificationList(
  userId: string | undefined,
  status: NotificationStatus | undefined,
) {
  return usePagedList(
    notificationKeys.list(userId, status),
    (cursor: string | null) => getNotifications(cursor ?? undefined, status),
    (page) => page.nextCursor,
    'Notifications could not be loaded.',
    { enabled: Boolean(userId) },
  );
}

/** Whether there are unread notifications: checked every minute while the tab is visible, on focus, and when they change. */
export function useUnreadNotifications(userId: string | undefined) {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: [...notificationKeys.unread, userId],
    queryFn: hasUnreadNotifications,
    enabled: Boolean(userId),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.unread });
    };
    window.addEventListener(notificationsChanged, refresh);
    return () => window.removeEventListener(notificationsChanged, refresh);
  }, [queryClient]);

  return Boolean(userId && data);
}

export function useNotificationPreferences() {
  return useLoad(
    notificationKeys.preferences,
    getNotificationPreferences,
    'Notification preferences could not be loaded.',
  );
}

export function useNotificationFellowships() {
  return useLoad(
    notificationKeys.fellowships,
    getNotificationFellowships,
    'Your fellowships could not be loaded.',
  );
}

export function useEmailPreferences() {
  return useLoad(
    notificationKeys.email,
    getEmailPreferences,
    'Email settings could not be loaded.',
  );
}
