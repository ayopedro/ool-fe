import { useAuth } from '../auth/useAuth';
import { useLoad } from '../hooks/useLoad';
import { useState } from 'react';
import { queryClient } from '../lib/queryClient';
import { toast } from 'sonner';
import { errorMessage } from '../lib/errors';
import { Loading } from '../components/Loading';

export type MembershipStatus = 'member' | 'pending' | 'none';

/**
 * The signed-in member's place in a group or department: a member, waiting
 * for approval, or neither. `update` runs a join or leave request with the
 * busy flag and an error toast.
 */
export function useMembership(kind: 'groups' | 'departments', id: string) {
  const { user, loading, request } = useAuth();
  const owner = kind === 'groups' ? 'group' : 'department';
  // Its own key: useMyMemberships caches a different shape under ['memberships', kind, userId], and
  // reading that here left the page "Checking membership…" until a reload. Invalidating
  // ['memberships', kind] still refreshes both.
  const membership = useLoad(
    ['memberships', kind, user?.id, 'status'],
    () =>
      Promise.all([
        request<{ id: string }[]>(`${kind}/mine`),
        request<Record<typeof owner, { id: string }>[]>(`${kind}/my-requests`),
      ]),
    'Could not load membership.',
    { enabled: Boolean(user) && !loading },
  );
  const [mine, requests] = membership.data ?? [null, null];
  const loaded: MembershipStatus | null =
    !mine || !requests
      ? null
      : mine.some((item) => item.id === id)
        ? 'member'
        : requests.some((item) => item[owner].id === id)
          ? 'pending'
          : 'none';
  // A join or leave answers with the new status; it stands in until the next load.
  const [changed, setChanged] = useState<MembershipStatus | null>(null);
  const status = changed ?? loaded;
  const { error } = membership;
  const [busy, setBusy] = useState(false);
  const setStatus = (next: MembershipStatus) => {
    setChanged(next);
    void queryClient.invalidateQueries({ queryKey: ['memberships', kind] });
  };
  const path = `${kind}/${encodeURIComponent(id)}/join`;
  async function update(action: () => Promise<void>, fallback: string) {
    setBusy(true);
    try {
      await action();
    } catch (failure) {
      toast.error(errorMessage(failure, fallback));
    } finally {
      setBusy(false);
    }
  }
  const progress = (
    <>
      {error && (
        <p role="alert">
          {error}{' '}
          {!status && (
            <button type="button" onClick={membership.reload}>
              Try again
            </button>
          )}
        </p>
      )}
      {!status && !error && <Loading>Checking membership…</Loading>}
    </>
  );
  return { user, loading, request, status, setStatus, busy, path, update, progress };
}
