import { authenticatedRequest } from '../../../common/auth/session';
import type {
  Notification,
  NotificationFellowship,
  NotificationPage,
  NotificationPreferences,
  NotificationStatus,
  NotificationType,
} from '../../../common/notifications/api/types';

async function request<T>(path: string, method: 'GET' | 'PATCH' | 'PUT' = 'GET', body?: object) {
  return authenticatedRequest<T>(path, method, body);
}

export function getNotifications(cursor?: string, status?: NotificationStatus, limit = 20) {
  const query = new URLSearchParams({ limit: String(limit) });
  if (cursor) query.set('cursor', cursor);
  if (status) query.set('status', status);
  return request<NotificationPage>(`notifications?${query}`);
}

export async function hasUnreadNotifications() {
  const page = await getNotifications(undefined, 'unread', 1);
  return page.items.some((item) => !item.readAt);
}

export function markNotificationRead(id: string) {
  return request<Notification>(`notifications/${encodeURIComponent(id)}/read`, 'PATCH');
}

export async function markAllNotificationsRead(
  onRead: (notification: Notification) => void,
  isCurrent: () => boolean,
) {
  let cursor: string | null = null;
  const seen = new Set<string>();
  do {
    const page = await getNotifications(cursor ?? undefined, 'unread');
    if (!isCurrent()) return;
    for (const item of page.items) {
      if (item.readAt) continue;
      const updated = await markNotificationRead(item.id);
      if (!isCurrent()) return;
      onRead(updated);
    }
    cursor = page.nextCursor;
    if (cursor && seen.has(cursor))
      throw new Error('Notification pagination returned a repeated cursor.');
    if (cursor) seen.add(cursor);
  } while (cursor);
}

export function getNotificationPreferences() {
  return request<NotificationPreferences>('notifications/preferences');
}

export function getNotificationFellowships() {
  return request<NotificationFellowship[]>('fellowships/mine');
}

export function setNotificationsOn(on: boolean) {
  return request<NotificationPreferences>('notifications/preferences/on', 'PUT', { on });
}

export function setNotificationTypeMuted(type: NotificationType, muted: boolean) {
  return request<NotificationPreferences>(
    `notifications/preferences/types/${encodeURIComponent(type)}`,
    'PUT',
    { muted },
  );
}

export function setFellowshipMuted(id: string, muted: boolean) {
  return request<NotificationPreferences>(
    `notifications/preferences/fellowships/${encodeURIComponent(id)}`,
    'PUT',
    { muted },
  );
}
