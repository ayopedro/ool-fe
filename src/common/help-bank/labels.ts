import type { OfferType, OfferStatus, RequestStatus } from './api/types';

/** ROOM is shown as "Accommodation": rooms, a spare bed or a short-term stay. */
export const offerTypeLabels: Record<OfferType, string> = {
  ITEM: 'Item',
  SERVICE: 'Service',
  ROOM: 'Accommodation',
};

export const offerStatusLabels: Record<OfferStatus, string> = {
  PENDING: 'Waiting for review',
  APPROVED: 'Live',
  CHANGES_REQUESTED: 'Changes requested',
  DECLINED: 'Declined',
  CLOSED: 'Closed',
  TAKEN: 'Taken',
};

export const requestStatusLabels: Record<RequestStatus, string> = {
  OPEN: 'Received',
  IN_PROGRESS: 'Being followed up',
  RESOLVED: 'Resolved',
};

export const offerCategories = [
  'Home',
  'Furniture',
  'Clothing',
  'Baby & children',
  'Food',
  'Books & study',
  'Electronics',
  'Practical help',
  'Transport',
  'Skills & advice',
  'Housing',
  'Other',
];
