import type { Profile } from './publicProfile';
import { useLoad } from '../hooks/useLoad';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { ApiError } from '../auth/api/auth';
import { useAuth } from '../auth/useAuth';
import type { OwnMember, AdminPage, MemberPage } from './types';

/** The signed-in person's own profile: null when they have not created one yet. */
export function useOwnProfile(userId: string | undefined, enabled: boolean) {
  const { request } = useAuth();
  return useQuery({
    queryKey: ['members', 'me', userId, 'profile'],
    enabled: enabled && Boolean(userId),
    // No profile yet (404) is not an error: it's an empty form to create one.
    queryFn: async () => {
      try {
        return await request<OwnMember>('members/me', 'GET');
      } catch (failure) {
        if (failure instanceof ApiError && failure.status === 404) return null;
        throw failure;
      }
    },
  });
}

/** One page of the admin member list; params holds the page and filters. */
export function useAdminMembers(params: URLSearchParams, enabled: boolean) {
  const { request } = useAuth();
  return useLoad(
    ['members', 'admin', params.toString()],
    () => request<AdminPage>(`members/admin?${params}`, 'GET'),
    'Could not load members.',
    { enabled, placeholderData: keepPreviousData },
  );
}

export function useMemberDirectory(
  search: string,
  page: number,
  params: URLSearchParams,
  enabled: boolean,
) {
  const { request } = useAuth();
  return useLoad(
    ['members', 'directory', search, page],
    () => request<MemberPage>(`members?${params}`, 'GET'),
    'Could not load the directory.',
    { enabled },
  );
}

/** What the completion prompt needs: the member's details (if not passed in) and how many teams they're in. */
export function useProfileCompletion(
  userId: string | undefined,
  fetchMember: boolean,
  dismissed: boolean,
) {
  const { request } = useAuth();
  return useQuery({
    queryKey: ['profile-completion', userId, fetchMember],
    enabled: Boolean(userId) && !dismissed,
    queryFn: async () => {
      const [member, groups, departments] = await Promise.all([
        fetchMember ? request<OwnMember>('members/me') : Promise.resolve(null),
        request<unknown[]>('groups/mine'),
        request<unknown[]>('departments/mine'),
      ]);
      return { member, teams: groups.length + departments.length };
    },
  });
}

export function useMemberProfile(id: string) {
  const { request } = useAuth();
  return useLoad(
    ['members', id, 'profile'],
    () => request<Profile>(`members/${encodeURIComponent(id)}/profile`),
    'This profile could not be loaded.',
  );
}
