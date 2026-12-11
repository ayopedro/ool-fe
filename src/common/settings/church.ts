import { useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AuthContext } from '../auth/useAuth';
import { authenticatedRequest, optionalAuthRequest } from '../auth/session';
import { queryClient } from '../lib/queryClient';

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

export function getChurchSettingsAdmin() {
  return authenticatedRequest<ChurchSettings>('settings/church/admin');
}

export async function saveChurchSettings(settings: Omit<ChurchSettings, 'bannerUpdatedAt'>) {
  const saved = await authenticatedRequest<ChurchSettings>(
    'settings/church/admin',
    'PUT',
    settings,
  );
  await queryClient.invalidateQueries({ queryKey: ['church-settings'] });
  return saved;
}

/**
 * Public church settings, loaded once per visit and per key (the signed-in
 * user, since the banner depends on it). Null while loading or if unavailable.
 */
export function useChurchSettings(key = '') {
  return (
    useQuery({
      queryKey: ['church-settings', key],
      queryFn: () => optionalAuthRequest<PublicChurchSettings>('settings/church'),
      staleTime: Infinity,
    }).data ?? null
  );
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
