import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../auth/useAuth';
import { authenticatedRequest, optionalAuthRequest } from '../auth/session';

export type GivingAccount = {
  label: string;
  accountName: string;
  bank: string | null;
  sortCode: string | null;
  accountNumber: string | null;
  reference: string | null;
  note: string | null;
};
/**
 * A reason for giving (tithe, offering, building fund…), with an optional online payment link
 * (e.g. Barclaycard Pay by Link) and a reference for bank transfers.
 */
export type GivingReason = {
  label: string;
  description: string | null;
  url: string | null;
  reference: string | null;
};
export type BannerTone = 'info' | 'celebration' | 'urgent';
export type SiteBanner = {
  message: string;
  tone: BannerTone;
  linkUrl: string | null;
  linkLabel: string | null;
  version: string;
};
export type PublicChurchSettings = {
  intercessorPhone: string | null;
  churchPhone?: string | null;
  carePhone?: string | null;
  givingReasons?: GivingReason[];
  givingAccounts: GivingAccount[];
  onlineGiving?: boolean;
  banner: SiteBanner | null;
};
export type ChurchSettings = {
  intercessorPhone: string | null;
  churchPhone: string | null;
  carePhone: string | null;
  givingReasons: GivingReason[];
  givingAccounts: GivingAccount[];
  bannerEnabled: boolean;
  bannerMessage: string | null;
  bannerTone: BannerTone;
  bannerAudience: 'everyone' | 'members';
  bannerLinkUrl: string | null;
  bannerLinkLabel: string | null;
  bannerUpdatedAt: string | null;
};

/** The church's main line, used when no prayer line has been set. */
export const CHURCH_PHONE = '+44 (0) 2382549777';

export function telHref(phone: string) {
  return `tel:${phone.replace(/\(0\)/g, '').replace(/[^\d+]/g, '')}`;
}

// One request per visit (and per signed-in user, since the banner depends on it).
const cache = new Map<string, Promise<PublicChurchSettings>>();

export function getChurchSettings(key = '') {
  let pending = cache.get(key);
  if (!pending) {
    pending = optionalAuthRequest<PublicChurchSettings>('settings/church');
    pending.catch(() => cache.delete(key));
    cache.set(key, pending);
  }
  return pending;
}

export function getChurchSettingsAdmin() {
  return authenticatedRequest<ChurchSettings>('settings/church/admin');
}

export async function saveChurchSettings(settings: Omit<ChurchSettings, 'bannerUpdatedAt'>) {
  const saved = await authenticatedRequest<ChurchSettings>(
    'settings/church/admin',
    'PUT',
    settings,
  );
  cache.clear();
  return saved;
}

/** Public church settings, loaded once per key (e.g. the signed-in user). Null while loading or if unavailable. */
export function useChurchSettings(key = '') {
  const [state, setState] = useState<{ key: string; value: PublicChurchSettings | null }>({
    key: '\u0000',
    value: null,
  });
  useEffect(() => {
    let active = true;
    getChurchSettings(key)
      .then((value) => {
        if (active) setState({ key, value });
      })
      .catch(() => {
        if (active) setState({ key, value: null });
      });
    return () => {
      active = false;
    };
  }, [key]);
  return state.key === key ? state.value : null;
}

export type PhoneLine = 'church' | 'care' | 'prayer';

/** The number admins set for a line in Church settings, falling back to the church's main number. */
export function useChurchPhone(line: PhoneLine = 'church') {
  const userId = useContext(AuthContext)?.user?.id ?? '';
  const settings = useChurchSettings(userId);
  const main = settings?.churchPhone || CHURCH_PHONE;
  if (line === 'care') return settings?.carePhone || main;
  if (line === 'prayer') return settings?.intercessorPhone || main;
  return main;
}
