import { authenticatedRequest } from '../auth/session';

export type NotificationType =
  | 'ANNOUNCEMENT'
  | 'EVENT_REMINDER'
  | 'FELLOWSHIP_POST'
  | 'FELLOWSHIP_REPLY'
  | 'RECOGNITION'
  | 'REACTION'
  | 'COMMENT'
  | 'DEPARTMENT_POST'
  | 'MEMBERSHIP'
  | 'MENTION'
  | 'GROUP_POST'
  | 'NEWCOMER'
  | 'ROSTER'
  | 'QUESTION_ASKED'
  | 'QUESTION_ANSWERED'
  | 'REPORT';

export type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
  target: {
    kind:
      | 'ANNOUNCEMENT'
      | 'EVENT'
      | 'FELLOWSHIP_POST'
      | 'RECOGNITION'
      | 'MEMBER_POST'
      | 'TESTIMONY'
      | 'DEPARTMENT_POST'
      | 'GROUP'
      | 'FELLOWSHIP'
      | 'DEPARTMENT'
      | 'NEWCOMER'
      | 'QUESTION'
      | 'REPORT';
    id: string;
    fellowshipId?: string;
  };
};

export type NotificationPage = {
  items: Notification[];
  nextCursor: string | null;
};
export type NotificationPreferences = {
  mutedTypes: NotificationType[];
  mutedFellowshipIds: string[];
};
export type NotificationFellowship = { id: string; name: string; slug: string };

async function request<T>(path: string, method: 'GET' | 'PATCH' | 'PUT' = 'GET', body?: object) {
  return authenticatedRequest<T>(path, method, body);
}

export type NotificationStatus = 'unread' | 'read';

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
