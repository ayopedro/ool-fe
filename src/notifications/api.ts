import { apiRequest, getAccessToken } from '../auth/api'

export type NotificationType = 'ANNOUNCEMENT' | 'EVENT_REMINDER' | 'FELLOWSHIP_POST' | 'FELLOWSHIP_REPLY'

export type Notification = {
  id: string
  type: NotificationType
  title: string
  body: string
  createdAt: string
  readAt: string | null
  target: { kind: 'ANNOUNCEMENT' | 'EVENT' | 'FELLOWSHIP_POST'; id: string; fellowshipId?: string }
}

export type NotificationPage = { items: Notification[]; nextCursor: string | null }
export type NotificationPreferences = {
  mutedTypes: NotificationType[]
  mutedFellowshipIds: string[]
}
export type NotificationFellowship = { id: string; name: string; slug: string }

async function request<T>(path: string, method: 'GET' | 'PATCH' | 'PUT' = 'GET', body?: object) {
  const token = getAccessToken()
  if (!token) throw new Error('Sign in to view your notifications.')
  return apiRequest<T>(path, { method, body, token })
}

export function getNotifications(cursor?: string) {
  const query = new URLSearchParams({ limit: '20' })
  if (cursor) query.set('cursor', cursor)
  return request<NotificationPage>(`notifications?${query}`)
}

export function markNotificationRead(id: string) {
  return request<Notification>(`notifications/${encodeURIComponent(id)}/read`, 'PATCH')
}

export function getNotificationPreferences() {
  return request<NotificationPreferences>('notifications/preferences')
}

export function getNotificationFellowships() {
  return request<NotificationFellowship[]>('fellowships/mine')
}

export function setNotificationTypeMuted(type: NotificationType, muted: boolean) {
  return request<NotificationPreferences>(`notifications/preferences/types/${encodeURIComponent(type)}`, 'PUT', { muted })
}

export function setFellowshipMuted(id: string, muted: boolean) {
  return request<NotificationPreferences>(`notifications/preferences/fellowships/${encodeURIComponent(id)}`, 'PUT', { muted })
}
