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
};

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

/** The signed-in member's spouse and spouse requests. */
export function useSpouse(enabled = true) {
  return useLoad(SPOUSE_KEY, getSpouse, 'Your spouse details could not be loaded.', { enabled });
}
