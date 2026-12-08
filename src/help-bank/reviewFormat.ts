import type { OfferStatus } from './api/types';

export type Decision = 'APPROVED' | 'CHANGES_REQUESTED' | 'DECLINED';

export const offerTabs: OfferStatus[] = [
  'PENDING',
  'APPROVED',
  'CHANGES_REQUESTED',
  'DECLINED',
  'CLOSED',
];

export const date = (value: string) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );
