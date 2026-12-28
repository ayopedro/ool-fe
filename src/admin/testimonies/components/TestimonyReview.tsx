import { useConfirmation } from '../../../common/components/useConfirmation';
import { useAuth } from '../../../common/auth/useAuth';
import type { PendingTestimony } from '../../../common/testimonies/api/testimonies';
import { useState } from 'react';
import { toast } from 'sonner';
import { message } from '../messages';
import { Loading } from '../../../common/components/Loading';
import { usePendingTestimonies } from '../../../common/testimonies/queries';
import { EmptyState } from '../../../common/components/StateMessage';

export function TestimonyReview() {
  const confirm = useConfirmation();
  const { request } = useAuth();
  const pending = usePendingTestimonies();
  const { data: items, setData: setItems } = pending;
  // A failed review is shown here too, until the queue is refreshed.
  const [reviewError, setError] = useState<string | null>(null);
  const error = reviewError ?? pending.error;
  const [busy, setBusy] = useState<string | null>(null);

  async function review(item: PendingTestimony, action: 'approve' | 'reject') {
    if (
      busy ||
      !(await confirm({
        message:
          action === 'approve'
            ? 'Approve and publish this testimony?'
            : 'Reject this testimony? It will not be published.',
        confirmLabel: action === 'approve' ? 'Approve and publish' : 'Reject',
      }))
    )
      return;
    setBusy(item.id);
    setError(null);
    try {
      await request(`testimonies/${encodeURIComponent(item.id)}/${action}`, 'POST');
      setItems((current) => current?.filter((entry) => entry.id !== item.id));
      toast.success(
        action === 'approve' ? 'Testimony approved and published.' : 'Testimony rejected.',
      );
    } catch (failure) {
      setError(`${message(failure)} Refresh the queue before trying again.`);
      toast.error('The review could not be completed. Refresh the queue before trying again.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="pending-testimonies">
      <h2 id="pending-testimonies">Awaiting review</h2>
      {error && (
        <div role="alert">
          <p className="testimony-error">{error}</p>
          <button
            className="testimony-text-button"
            type="button"
            disabled={busy !== null}
            onClick={() => {
              setError(null);
              pending.reload();
            }}
          >
            Refresh queue
          </button>
        </div>
      )}
      {items === null && !error ? (
        <Loading>Loading testimonies…</Loading>
      ) : items?.length === 0 ? (
        <EmptyState size="inline">No testimonies are awaiting review.</EmptyState>
      ) : (
        <div className="testimony-review-list">
          {items?.map((item) => (
            <article className="testimony-panel" key={item.id}>
              <p>
                <strong>
                  {item.author.firstName} {item.author.lastName}
                </strong>{' '}
                · {item.anonymous ? 'Publish anonymously' : 'Publish with name'}
              </p>
              <p className="testimony-content">{item.content}</p>
              <div className="testimony-actions">
                <button
                  className="btn"
                  type="button"
                  disabled={busy !== null || error !== null}
                  onClick={() => review(item, 'approve')}
                >
                  Approve and publish
                </button>
                <button
                  className="testimony-secondary"
                  type="button"
                  disabled={busy !== null || error !== null}
                  onClick={() => review(item, 'reject')}
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
