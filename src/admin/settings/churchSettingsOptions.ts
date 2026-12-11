import type { GivingAccount, BannerTone } from '../../common/settings/church';
import { Info, PartyPopper, Megaphone } from 'lucide-react';

export const suggestedReasons = [
  'Tithe',
  'Sunday offering',
  'Thanksgiving offering',
  'First fruits',
  'Seed offering',
  'Building fund',
  'Missions offering',
  'Welfare',
  'Special offering',
];

export const emptyAccount = (): GivingAccount => ({
  label: 'Church account',
  accountName: 'RCCG Oasis of Life',
  bank: 'Barclays',
  sortCode: null,
  accountNumber: null,
  reference: null,
  note: null,
});

export const tones: { value: BannerTone; label: string; icon: typeof Info }[] = [
  { value: 'info', label: 'Information', icon: Info },
  { value: 'celebration', label: 'Celebration', icon: PartyPopper },
  { value: 'urgent', label: 'Important', icon: Megaphone },
];

/** Blank inputs are saved as null. */
export const optionalText = (value: string) => (value.trim() ? value : null);
