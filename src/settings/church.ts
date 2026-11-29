import { useEffect, useState } from 'react'
import { authenticatedRequest, optionalAuthRequest } from '../auth/session'

export type GivingAccount = {
  label: string
  accountName: string
  bank: string | null
  sortCode: string | null
  accountNumber: string | null
  reference: string | null
  note: string | null
}
export type BannerTone = 'info' | 'celebration' | 'urgent'
export type SiteBanner = { message: string; tone: BannerTone; linkUrl: string | null; linkLabel: string | null; version: string }
export type PublicChurchSettings = { intercessorPhone: string | null; givingAccounts: GivingAccount[]; banner: SiteBanner | null }
export type ChurchSettings = {
  intercessorPhone: string | null
  givingAccounts: GivingAccount[]
  bannerEnabled: boolean
  bannerMessage: string | null
  bannerTone: BannerTone
  bannerAudience: 'everyone' | 'members'
  bannerLinkUrl: string | null
  bannerLinkLabel: string | null
  bannerUpdatedAt: string | null
}

/** The church's main line, used when no prayer line has been set. */
export const CHURCH_PHONE = '+44 (0) 2382549777'

export function telHref(phone: string) {
  return `tel:${phone.replace(/\(0\)/g, '').replace(/[^\d+]/g, '')}`
}

export function getChurchSettings() {
  return optionalAuthRequest<PublicChurchSettings>('settings/church')
}

export function getChurchSettingsAdmin() {
  return authenticatedRequest<ChurchSettings>('settings/church/admin')
}

export function saveChurchSettings(settings: Omit<ChurchSettings, 'bannerUpdatedAt'>) {
  return authenticatedRequest<ChurchSettings>('settings/church/admin', 'PUT', settings)
}

/** Public church settings, loaded once per key (e.g. the signed-in user). Null while loading or if unavailable. */
export function useChurchSettings(key = '') {
  const [state, setState] = useState<{ key: string; value: PublicChurchSettings | null }>({ key: '\u0000', value: null })
  useEffect(() => {
    let active = true
    getChurchSettings().then((value) => { if (active) setState({ key, value }) }).catch(() => { if (active) setState({ key, value: null }) })
    return () => { active = false }
  }, [key])
  return state.key === key ? state.value : null
}
