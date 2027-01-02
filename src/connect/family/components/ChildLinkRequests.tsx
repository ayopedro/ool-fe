import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../../common/auth/useAuth';
import { CHILDREN_KEY, useChildLinkRequests } from '../../../common/children/queries';
import type { ChildLinkRequest } from '../../../common/children/types';
import { errorMessage } from '../../../common/lib/errors';
import { queryClient } from '../../../common/lib/queryClient';

/** A parent listed the signed-in member as their child: they confirm it's them, or say it isn't. */
export function ChildLinkRequests() {
  const { data } = useChildLinkRequests();
  if (!data?.length) return null;
  return (
    <section aria-labelledby="family-link-requests" className="family-requests">
      <h3 id="family-link-requests">Waiting for you</h3>
      <ul>
        {data.map((request) => (
          <LinkRequest key={request.childId} request={request} />
        ))}
      </ul>
    </section>
  );
}

function LinkRequest({ request }: { request: ChildLinkRequest }) {
  const { request: send } = useAuth();
  const [busy, setBusy] = useState(false);
  const parents = request.parents.join(' and ');

  async function answer(accept: boolean) {
    setBusy(true);
    try {
      await (accept
        ? send(`children/link-requests/${request.childId}/accept`, 'POST')
        : send(`children/link-requests/${request.childId}`, 'DELETE'));
      await queryClient.invalidateQueries({ queryKey: CHILDREN_KEY });
      toast.success(accept ? `You’re now in ${parents}’s family.` : 'Request declined.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not answer this request.'));
      setBusy(false);
    }
  }

  return (
    <li className="child-card">
      <p>
        <strong>
          {parents} listed you as their child, {request.childName}
        </strong>
        <small>
          Confirm it’s you to join their family. Your own account stays yours, and you keep your
          details up to date yourself.
        </small>
      </p>
      <div className="child-actions">
        <button
          className="btn btn-small"
          type="button"
          disabled={busy}
          onClick={() => void answer(true)}
        >
          That’s me
        </button>
        <button
          className="btn btn-small btn-ghost"
          type="button"
          disabled={busy}
          onClick={() => void answer(false)}
        >
          Not me
        </button>
      </div>
    </li>
  );
}
