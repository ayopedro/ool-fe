import { useState } from 'react';
import { toast } from 'sonner';
import { Loading } from '../../components/Loading';
import { errorMessage } from '../../lib/errors';
import { approveMembershipRequest, rejectMembershipRequest } from '../api/fellowships';
import type { Fellowship } from '../api/types';
import { useMembershipRequests } from '../queries';
import { EmptyState } from '../../components/StateMessage';

/** People asking to join, for the leader (or a helper or fellowship manager) to approve or decline. */
export function MembershipRequests({
  fellowshipId,
  note,
  onChange,
  showEmpty = false,
}: {
  fellowshipId: string;
  /** Why someone other than the leader is seeing these. */
  note: string | null;
  onChange: (update: (current: Fellowship) => Fellowship) => void;
  /** Say so when there are none, rather than showing nothing (in a tab of its own). */
  showEmpty?: boolean;
}) {
  const pending = useMembershipRequests(fellowshipId, true);
  const requests = pending.data ?? [];
  const loading = pending.query.isFetching;
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);

  async function review(memberId: string, approve: boolean) {
    setBusyMemberId(memberId);
    try {
      if (approve) await approveMembershipRequest(fellowshipId, memberId);
      else await rejectMembershipRequest(fellowshipId, memberId);
      pending.setData((current) =>
        (current ?? []).filter((request) => request.member.id !== memberId),
      );
      if (approve)
        onChange((current) => ({ ...current, memberCount: (current.memberCount ?? 0) + 1 }));
      toast.success(approve ? 'Membership approved.' : 'Membership request declined.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'The membership request could not be updated.'));
    } finally {
      setBusyMemberId(null);
    }
  }

  if (requests.length === 0 && !loading && !pending.error)
    return showEmpty ? (
      <EmptyState size="inline">No one is waiting to join right now.</EmptyState>
    ) : null;
  return (
    <section className="fellowship-requests" aria-labelledby="fellowship-requests-title">
      <h2 id="fellowship-requests-title">
        Membership requests
        {requests.length > 0 && <span className="fellowship-request-count">{requests.length}</span>}
      </h2>
      {note && <p className="muted">{note}</p>}
      {loading && <Loading>Loading membership requests…</Loading>}
      {pending.error && (
        <p className="fellowship-error" role="alert">
          {pending.error}
        </p>
      )}
      {requests.map((request) => (
        <article className="fellowship-request" key={request.member.id}>
          <div>
            <strong>
              {request.member.firstName} {request.member.lastName}
            </strong>
            <time dateTime={request.createdAt}>
              Requested {new Date(request.createdAt).toLocaleDateString()}
            </time>
          </div>
          <div className="fellowship-request-actions">
            <button
              type="button"
              className="btn btn-small"
              disabled={busyMemberId !== null}
              onClick={() => review(request.member.id, true)}
            >
              Approve
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-small"
              disabled={busyMemberId !== null}
              onClick={() => review(request.member.id, false)}
            >
              Decline
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
