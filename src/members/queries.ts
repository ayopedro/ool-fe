import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../auth/api/auth';
import { useAuth } from '../auth/useAuth';
import type { OwnMember } from './types';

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
