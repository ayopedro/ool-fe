import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import { usePortalPath } from '../../hooks/usePortalPath';
import { errorMessage } from '../../lib/errors';
import { requestFellowshipMembership } from '../api/fellowships';
import type { Fellowship } from '../api/types';

/** Where the signed-in person stands with the fellowship, and the way to ask to join. */
export function FellowshipMembership({
  routeId,
  fellowship,
  onChange,
}: {
  /** The ID or slug the page was opened with, to come back to after signing in. */
  routeId: string;
  fellowship: Fellowship;
  onChange: (update: (current: Fellowship) => Fellowship) => void;
}) {
  const portalPath = usePortalPath();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const status = fellowship.currentUserMembershipState;

  async function join() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await requestFellowshipMembership(fellowship.id);
      onChange((current) => ({ ...current, currentUserMembershipState: result.status }));
      toast.success(
        result.status === 'PENDING'
          ? 'Your request has been sent to the fellowship leader.'
          : 'You’re already a member of this fellowship.',
      );
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your membership request could not be sent.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="fellowship-membership">
      {loading && <Loading>Checking your session…</Loading>}
      {!loading && !user && (
        <p>
          <Link
            className="link"
            to="/login"
            state={{ returnTo: portalPath(`/fellowships/${encodeURIComponent(routeId)}`) }}
          >
            Sign in
          </Link>{' '}
          to request membership and join the conversation.
        </p>
      )}
      {!loading && user && status === 'NONE' && (
        <button className="btn" type="button" disabled={busy} onClick={join}>
          {busy ? 'Sending request…' : 'Request to join'}
        </button>
      )}
      {user && status === 'PENDING' && (
        <p className="fellowship-pending" role="status">
          Your membership request is awaiting leader approval.
        </p>
      )}
      {user && (status === 'MEMBER' || status === 'LEADER') && (
        <p className="fellowship-approved">
          You&rsquo;re {status === 'LEADER' ? 'the leader' : 'a member'} of this fellowship.
        </p>
      )}
      {user && status === null && (
        <p className="fellowship-error">
          Membership status is unavailable. Refresh the page to try again.
        </p>
      )}
    </section>
  );
}
