import { authenticatedRequest } from '../auth/session';
import { useLoad } from '../hooks/useLoad';

export type SpousePerson = {
  memberId: string;
  firstName: string;
  lastName: string;
  name: string;
  photoUrl: string | null;
};
export type SpouseWaiting = SpousePerson & { createdAt: string };

/** Your confirmed spouse, the request you sent, and requests waiting for you. */
export type SpouseState = {
  spouse: SpousePerson | null;
  sent: SpouseWaiting | null;
  received: SpouseWaiting[];
  /** A spouse without an account, as this member gave them. Only they see the email. */
  withoutAccount?: {
    firstName: string;
    lastName: string;
    name: string;
    email: string | null;
  } | null;
};

export type SpouseWithoutAccount = { firstName: string; lastName: string; email?: string };

export const SPOUSE_KEY = ['members', 'me', 'spouse'];
const base = 'members/me/spouse';

export const getSpouse = () => authenticatedRequest<SpouseState>(base);
export const askSpouse = (memberId: string) =>
  authenticatedRequest<SpouseState>(base, 'PUT', { memberId });
export const removeSpouse = () => authenticatedRequest<SpouseState>(base, 'DELETE');
export const cancelSpouseRequest = () =>
  authenticatedRequest<SpouseState>(`${base}/request`, 'DELETE');
export const confirmSpouse = (memberId: string) =>
  authenticatedRequest<SpouseState>(
    `${base}/requests/${encodeURIComponent(memberId)}/accept`,
    'POST',
  );
export const declineSpouse = (memberId: string) =>
  authenticatedRequest<SpouseState>(`${base}/requests/${encodeURIComponent(memberId)}`, 'DELETE');

export const addSpouseWithoutAccount = (spouse: SpouseWithoutAccount) =>
  authenticatedRequest<SpouseState & { alreadyHasAccount: boolean }>(
    `${base}/without-account`,
    'PUT',
    spouse,
  );
export const removeSpouseWithoutAccount = () =>
  authenticatedRequest<SpouseState>(`${base}/without-account`, 'DELETE');
export const inviteSpouseWithoutAccount = () =>
  authenticatedRequest<SpouseState & { invited: 'invited' | 'existing' }>(
    `${base}/without-account/invite`,
    'POST',
  );

/** The signed-in member's spouse and spouse requests. */
export function useSpouse(enabled = true) {
  return useLoad(SPOUSE_KEY, getSpouse, 'Your spouse details could not be loaded.', { enabled });
}
