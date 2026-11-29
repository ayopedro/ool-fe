import { apiRequest } from '../auth/api'
import { authenticatedRequest } from '../auth/session'

export type PrayerAccess = { canView: boolean; canManage: boolean }
export type PrayerWallItem = {
  id: string
  displayName: string | null
  email: string | null
  message: string
  createdAt: string
  archivedAt: string | null
  prayedCount: number
  prayedByMe: boolean
}
export type PrayerWallPage = { access: PrayerAccess; items: PrayerWallItem[]; nextOffset: number | null }

export function submitPrayerRequest(body: { message: string; name?: string; email?: string; isAnonymous: boolean; website?: string }) {
  return apiRequest<null>('prayer-requests', { method: 'POST', body })
}

export function getPrayerAccess() {
  return authenticatedRequest<PrayerAccess>('prayer-requests/access')
}

export function getPrayerWall(status: 'open' | 'archived', offset = 0) {
  const query = new URLSearchParams({ status, offset: String(offset), limit: '20' })
  return authenticatedRequest<PrayerWallPage>(`prayer-requests?${query}`)
}

export function setPrayed(id: string, prayed: boolean) {
  return authenticatedRequest<{ prayedCount: number; prayedByMe: boolean }>(`prayer-requests/${encodeURIComponent(id)}/prayed`, prayed ? 'PUT' : 'DELETE')
}

export function setPrayerArchived(id: string, archived: boolean) {
  return authenticatedRequest<{ archivedAt: string | null }>(`prayer-requests/${encodeURIComponent(id)}/archive`, 'PATCH', { archived })
}
