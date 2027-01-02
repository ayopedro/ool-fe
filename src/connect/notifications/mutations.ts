import { useMutation, useQueryClient } from '@tanstack/react-query';
import { setPagedItems } from '../../common/hooks/usePagedList';
import { saveEmailPreferences } from '../../common/notifications/api/emails';
import {
  markAllNotificationsRead,
  markNotificationRead,
  setFellowshipMuted,
  setNotificationTypeMuted,
  setNotificationsOn,
} from './api/notifications';
import type {
  Notification,
  NotificationPage,
  NotificationStatus,
  NotificationType,
} from '../../common/notifications/api/types';
import { notificationKeys, notificationsChanged } from './queries';

/**
 * Puts a freshly read notification into the list being shown (or takes it out
 * of the unread tab), and marks the other tabs as out of date.
 */
function useApplyRead(userId: string | undefined, status: NotificationStatus | undefined) {
  const queryClient = useQueryClient();
  return (updated: Notification) => {
    setPagedItems<NotificationPage, string>(
      queryClient,
      notificationKeys.list(userId, status),
      (items) =>
        status === 'unread'
          ? items.filter((item) => item.id !== updated.id)
          : items.map((item) => (item.id === updated.id ? updated : item)),
    );
    void queryClient.invalidateQueries({ queryKey: notificationKeys.lists, refetchType: 'none' });
  };
}

export function useMarkNotificationRead(
  userId: string | undefined,
  status: NotificationStatus | undefined,
) {
  const applyRead = useApplyRead(userId, status);
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: (updated) => {
      applyRead(updated);
      window.dispatchEvent(new Event(notificationsChanged));
    },
  });
}

/**
 * Marks every unread notification as read, one at a time, showing each as it
 * goes. Resolves to how many were marked, and to the failure if it stopped
 * part way, so the page can say what happened.
 */
export function useMarkAllNotificationsRead(
  userId: string | undefined,
  status: NotificationStatus | undefined,
) {
  const applyRead = useApplyRead(userId, status);
  return useMutation({
    mutationFn: async (isCurrent: () => boolean) => {
      let updated = 0;
      try {
        await markAllNotificationsRead((notification) => {
          updated += 1;
          applyRead(notification);
        }, isCurrent);
        return { updated, failure: null };
      } catch (failure) {
        return { updated, failure };
      } finally {
        if (updated) window.dispatchEvent(new Event(notificationsChanged));
      }
    },
  });
}

type MuteChange =
  | { kind: 'all'; on: boolean }
  | { kind: 'type'; type: NotificationType; muted: boolean }
  | { kind: 'fellowship'; id: string; muted: boolean };

export function useMuteNotifications() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (change: MuteChange) =>
      change.kind === 'all'
        ? setNotificationsOn(change.on)
        : change.kind === 'type'
          ? setNotificationTypeMuted(change.type, change.muted)
          : setFellowshipMuted(change.id, change.muted),
    onSuccess: (preferences) => {
      queryClient.setQueryData(notificationKeys.preferences, preferences);
    },
  });
}

export function useSaveEmailPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveEmailPreferences,
    onSuccess: (preferences) => {
      queryClient.setQueryData(notificationKeys.email, preferences);
    },
  });
}
