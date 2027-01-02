import type { OfferStatus } from './api/types';

export type Decision = 'APPROVED' | 'CHANGES_REQUESTED' | 'DECLINED';

export const offerTabs: OfferStatus[] = [
  'PENDING',
  'APPROVED',
  'CHANGES_REQUESTED',
  'DECLINED',
  'TAKEN',
  'CLOSED',
];

export const date = (value: string) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );

/** A date without the time, e.g. for when something was shared. */
export const dayDate = (value: string) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
