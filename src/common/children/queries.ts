import { keepPreviousData } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';
import { useLoad } from '../hooks/useLoad';
import type { Child, ChildLinkRequest, FamilyPage, Parent } from './types';

export const CHILDREN_KEY = ['children'] as const;

/** The children on the signed-in member's profile. */
export function useMyChildren(enabled: boolean) {
  const { request } = useAuth();
  return useLoad(
    [...CHILDREN_KEY, 'mine'],
    () => request<Child[]>('children', 'GET'),
    'Could not load your children.',
    { enabled },
  );
}

/** The signed-in member's parents, when a parent added them as a child. Usually empty. */
export function useMyParents(enabled: boolean) {
  const { request } = useAuth();
  return useLoad(
    [...CHILDREN_KEY, 'parents'],
    () => request<Parent[]>('children/parents', 'GET'),
    'Could not load your parents.',
    { enabled },
  );
}

/** One page of families with their children, for admins with "View families and children". */
export function useFamilies(params: URLSearchParams) {
  const { request } = useAuth();
  return useLoad(
    [...CHILDREN_KEY, 'admin', 'families', params.toString()],
    () => request<FamilyPage>(`children/admin/families?${params}`, 'GET'),
    'Could not load families.',
    { placeholderData: keepPreviousData },
  );
}

/** Children whose birthday is within the next `days` days. */
export function useChildBirthdays(days: number) {
  const { request } = useAuth();
  return useLoad(
    [...CHILDREN_KEY, 'admin', 'birthdays', days],
    () => request<Child[]>(`children/admin/birthdays?days=${days}`, 'GET'),
    "Could not load children's birthdays.",
  );
}

/** Parents asking the signed-in member to confirm they're their child. Usually empty. */
export function useChildLinkRequests() {
  const { request } = useAuth();
  return useLoad(
    [...CHILDREN_KEY, 'link-requests'],
    () => request<ChildLinkRequest[]>('children/link-requests', 'GET'),
    'Could not load requests.',
  );
}
