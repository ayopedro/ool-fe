import { authenticatedRequest, optionalAuthRequest } from '../auth/session'

export type PrayerAccess = { canView: boolean; canManage: boolean }
export type PrayerWallItem = {
  id: string
  displayName: string | null
  email: string | null
  message: string
  createdAt: string
  prayedCount: number
  prayedByMe: boolean
}
export type PrayerWallPage = { access: PrayerAccess; items: PrayerWallItem[]; nextOffset: number | null }

export function submitPrayerRequest(body: { message: string; name?: string; email?: string; isAnonymous: boolean; website?: string }) {
  return optionalAuthRequest<null>('prayer-requests', 'POST', body)
}

export function getPrayerAccess() {
  return authenticatedRequest<PrayerAccess>('prayer-requests/access')
}

/** Open: nobody has prayed for it yet. Prayed: at least one intercessor has. */
export type PrayerWallStatus = 'open' | 'prayed'

export function getPrayerWall(status: PrayerWallStatus, offset = 0) {
  const query = new URLSearchParams({ status, offset: String(offset), limit: '20' })
  return authenticatedRequest<PrayerWallPage>(`prayer-requests?${query}`)
}

export function setPrayed(id: string, prayed: boolean) {
  return authenticatedRequest<{ prayedCount: number; prayedByMe: boolean }>(`prayer-requests/${encodeURIComponent(id)}/prayed`, prayed ? 'PUT' : 'DELETE')
}
