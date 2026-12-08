import { ApiError, apiRequest, getAccessToken } from '../../auth/api/auth';
import { authenticatedRequest } from '../../auth/session';

export type OfferType = 'ITEM' | 'SERVICE' | 'ROOM';
export type OfferStatus = 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED' | 'DECLINED' | 'CLOSED';
export type RequestStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export type OfferFields = {
  type: OfferType;
  title: string;
  category: string;
  description: string;
  location: string | null;
  roomPrice: string | null;
  roomAvailability: string | null;
  photos: string[];
};
export type Offer = OfferFields & {
  id: string;
  createdAt: string;
  sharedBy: string | null;
  interestCount: number;
  isMine: boolean;
  interested: boolean;
};
export type OfferPage = {
  items: Offer[];
  nextOffset: number | null;
  canModerate: boolean;
};
export type MyOffer = OfferFields & {
  id: string;
  status: OfferStatus;
  reviewNote: string | null;
  createdAt: string;
  interests: {
    name: string | null;
    email: string;
    message: string | null;
    createdAt: string;
  }[];
};
export type MyActivity = {
  offers: MyOffer[];
  requests: {
    id: string;
    title: string;
    details: string;
    status: RequestStatus;
    createdAt: string;
  }[];
  interests: {
    id: string;
    title: string;
    type: OfferType;
    status: OfferStatus;
    createdAt: string;
  }[];
};
export type ReviewOffer = OfferFields & {
  id: string;
  status: OfferStatus;
  reviewNote: string | null;
  createdAt: string;
  ownerName: string | null;
  ownerEmail: string;
  interestCount: number;
};
export type ReviewRequest = {
  id: string;
  title: string;
  details: string;
  status: RequestStatus;
  createdAt: string;
  requesterName: string | null;
  requesterEmail: string;
  requesterPhone: string | null;
};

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

/** Public, but sends the session when there is one so the response can mark the viewer's interests. */
export type OfferCategory = { name: string; count: number };

/** Categories with something on offer right now, most offers first. */
export function listOfferCategories() {
  return apiRequest<OfferCategory[]>('help-bank/categories');
}

export async function listOffers(params: {
  type?: OfferType;
  category?: string;
  q?: string;
  offset?: number;
}) {
  const query = new URLSearchParams({
    offset: String(params.offset ?? 0),
    limit: '24',
  });
  if (params.type) query.set('type', params.type);
  if (params.category) query.set('category', params.category);
  if (params.q?.trim()) query.set('q', params.q.trim());
  const path = `help-bank/offers?${query}`;
  const token = getAccessToken() ?? undefined;
  try {
    return await apiRequest<OfferPage>(path, { token });
  } catch (failure) {
    // An expired session should not hide public listings.
    if (token && failure instanceof ApiError && failure.status === 401)
      return apiRequest<OfferPage>(path);
    throw failure;
  }
}

export function uploadOfferPhoto(file: File) {
  const body = new FormData();
  body.append('file', file);
  return authenticatedRequest<{ url: string }>('help-bank/photos', 'POST', body);
}

export const createOffer = (fields: OfferFields) =>
  authenticatedRequest<{ id: string; status: OfferStatus }>('help-bank/offers', 'POST', fields);
export const updateOffer = (id: string, fields: OfferFields) =>
  authenticatedRequest<{ id: string; status: OfferStatus }>(
    `help-bank/offers/${encodeURIComponent(id)}`,
    'PUT',
    fields,
  );
export const closeOffer = (id: string) =>
  authenticatedRequest<{ id: string; status: OfferStatus }>(
    `help-bank/offers/${encodeURIComponent(id)}/close`,
    'POST',
  );
export const showInterest = (id: string, message?: string) =>
  authenticatedRequest<{ interested: boolean; interestCount: number }>(
    `help-bank/offers/${encodeURIComponent(id)}/interest`,
    'PUT',
    { message: message?.trim() || null },
  );
export const withdrawInterest = (id: string) =>
  authenticatedRequest<{ interested: boolean; interestCount: number }>(
    `help-bank/offers/${encodeURIComponent(id)}/interest`,
    'DELETE',
  );
export const askForHelp = (title: string, details: string) =>
  authenticatedRequest<{ id: string }>('help-bank/requests', 'POST', {
    title,
    details,
  });
export const getMyActivity = () => authenticatedRequest<MyActivity>('help-bank/me');
export const getReviewOffers = (status: OfferStatus) =>
  authenticatedRequest<ReviewOffer[]>(`help-bank/review/offers?status=${status}`);
export const decideOffer = (
  id: string,
  decision: 'APPROVED' | 'CHANGES_REQUESTED' | 'DECLINED',
  note?: string,
) =>
  authenticatedRequest<{ status: OfferStatus }>(
    `help-bank/review/offers/${encodeURIComponent(id)}`,
    'PATCH',
    { decision, note: note?.trim() || null },
  );
export const getReviewRequests = (status?: RequestStatus) =>
  authenticatedRequest<ReviewRequest[]>(
    `help-bank/review/requests${status ? `?status=${status}` : ''}`,
  );
export const setRequestStatus = (id: string, status: RequestStatus) =>
  authenticatedRequest<{ status: RequestStatus }>(
    `help-bank/review/requests/${encodeURIComponent(id)}`,
    'PATCH',
    { status },
  );
