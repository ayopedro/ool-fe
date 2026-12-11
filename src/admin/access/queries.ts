import { useAuth } from '../../common/auth/useAuth';
import { useLoad } from '../../common/hooks/useLoad';
import type { Scope } from './scopes';
import type { AccountTypeCounts, Profile, UserAccess } from './types';

export function useAccessSettings() {
  const { request } = useAuth();
  return useLoad(
    ['access', 'settings'],
    async () => {
      const [profiles, scopes] = await Promise.all([
        request<Profile[]>('access/profiles'),
        request<Scope[]>('access/scopes'),
      ]);
      return { profiles, scopes };
    },
    'Could not load access settings.',
  );
}

export function useAccountTypeCounts() {
  const { request } = useAuth();
  return useLoad(
    ['access', 'account-types'],
    () => request<AccountTypeCounts>('access/account-types'),
    'Could not load account types.',
  );
}

/** One person's account type and roles, when they're known up front rather than searched for. */
export function useUserAccess(userId: string | null) {
  const { request } = useAuth();
  return useLoad(
    ['access', 'user', userId],
    () => request<UserAccess>(`access/users/${encodeURIComponent(userId ?? '')}`),
    'Could not load their access.',
    { enabled: Boolean(userId) },
  );
}
