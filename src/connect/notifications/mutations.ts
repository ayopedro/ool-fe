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
  EmailPreferences,
  Notification,
  NotificationPreferences,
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

/** Shows a change to the preferences straight away, before the server has saved it. */
function applyMute(preferences: NotificationPreferences, change: MuteChange) {
  const toggle = <T>(list: T[], item: T, muted: boolean) =>
    muted
      ? [...list.filter((value) => value !== item), item]
      : list.filter((value) => value !== item);
  if (change.kind === 'all') return { ...preferences, notificationsOn: change.on };
  if (change.kind === 'type')
    return {
      ...preferences,
      mutedTypes: toggle(preferences.mutedTypes, change.type, change.muted),
    };
  return {
    ...preferences,
    mutedFellowshipIds: toggle(preferences.mutedFellowshipIds, change.id, change.muted),
  };
}

/**
 * Shows each change at once and saves it in the background, so the other switches stay as they
 * are. The server's answer is only kept once nothing else is saving, so an earlier answer can't
 * undo a later change; a failure reloads what the server has.
 */
function useSaveInstantly<Change, Data>(
  key: readonly unknown[],
  save: (change: Change) => Promise<Data>,
  apply: (data: Data, change: Change) => Data,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: [...key, 'save'],
    mutationFn: save,
    onMutate: async (change) => {
      await queryClient.cancelQueries({ queryKey: key });
      queryClient.setQueryData<Data>(key, (current) => current && apply(current, change));
    },
    onSuccess: (data) => {
      if (queryClient.isMutating({ mutationKey: [...key, 'save'] }) <= 1)
        queryClient.setQueryData(key, data);
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

export function useMuteNotifications() {
  return useSaveInstantly(
    notificationKeys.preferences,
    (change: MuteChange) =>
      change.kind === 'all'
        ? setNotificationsOn(change.on)
        : change.kind === 'type'
          ? setNotificationTypeMuted(change.type, change.muted)
          : setFellowshipMuted(change.id, change.muted),
    applyMute,
  );
}

export function useSaveEmailPreferences() {
  return useSaveInstantly(
    notificationKeys.email,
    saveEmailPreferences,
    (preferences: EmailPreferences, changes: Parameters<typeof saveEmailPreferences>[0]) => ({
      ...preferences,
      ...changes,
    }),
  );
}
