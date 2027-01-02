import { ApiError, apiRequest, getAccessToken } from '../../auth/api/auth';
import { authenticatedRequest } from '../../auth/session';
import type {
  OfferType,
  OfferStatus,
  RequestStatus,
  OfferFields,
  OfferPage,
  MyActivity,
  ReviewOffer,
  ReviewRequest,
  OfferCategory,
  HelpBankTerms,
  Offer,
} from './types';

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
  authenticatedRequest<InterestResult>(
    `help-bank/offers/${encodeURIComponent(id)}/interest`,
    'PUT',
    { message: message?.trim() || null },
  );
export const withdrawInterest = (id: string) =>
  authenticatedRequest<InterestResult>(
    `help-bank/offers/${encodeURIComponent(id)}/interest`,
    'DELETE',
  );
export const askForHelp = (title: string, details: string) =>
  authenticatedRequest<{ id: string }>('help-bank/requests', 'POST', {
    title,
    details,
  });
export type InterestResult = Pick<Offer, 'interested' | 'interestCount' | 'contact'>;
/** One offer, for a link to it. */
export const getOffer = (id: string) =>
  authenticatedRequest<Offer & { status: OfferStatus }>(
    `help-bank/offers/${encodeURIComponent(id)}`,
  );
export const getMyActivity = () => authenticatedRequest<MyActivity>('help-bank/me');
export const getHelpBankTerms = () => authenticatedRequest<HelpBankTerms>('help-bank/terms');
export const acceptHelpBankTerms = () =>
  authenticatedRequest<HelpBankTerms>('help-bank/terms', 'POST');
/** Records who an offer went to: someone who showed interest, or null for someone else. */
export const addHandover = (id: string, recipientUserId: string | null) =>
  authenticatedRequest<{ id: string; createdAt: string; status: OfferStatus }>(
    `help-bank/offers/${encodeURIComponent(id)}/handovers`,
    'POST',
    { recipientUserId },
  );
export const removeHandover = (id: string, handoverId: string) =>
  authenticatedRequest<{ status: OfferStatus }>(
    `help-bank/offers/${encodeURIComponent(id)}/handovers/${encodeURIComponent(handoverId)}`,
    'DELETE',
  );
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
