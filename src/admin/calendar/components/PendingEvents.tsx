import { useState } from 'react';
import { toast } from 'sonner';
import { Check, Send, Undo2 } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { RowActions } from '../../components/RowActions';
import { spanLabel } from '../../../common/content/eventSpan';
import { errorMessage } from '../../../common/lib/errors';
import type { PendingEvent } from '../../../common/calendar/eventForm';

type Move = 'publish' | 'submit' | 'reject';

/** Events not yet on the website: publishers approve or send them back, writers submit drafts. */
export function PendingEvents({
  pending,
  canPublish,
  onMoved,
}: {
  pending: PendingEvent[];
  canPublish: boolean;
  onMoved: () => Promise<unknown>;
}) {
  const { request } = useAuth();
  const [busy, setBusy] = useState(false);

  async function move(item: PendingEvent, action: Move, success: string) {
    if (busy) return;
    setBusy(true);
    try {
      await request(`events/${encodeURIComponent(item.id)}/${action}`, 'POST');
      toast.success(success);
      await onMoved();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not update the event.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>Awaiting approval</h2>
          <p>These events are not visible until published.</p>
        </div>
      </div>
      <div
        className="admin-table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Events awaiting approval"
      >
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Event</th>
              <th scope="col">Date</th>
              <th scope="col">Status</th>
              <th scope="col" className="row-actions-cell">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {pending.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.title}</th>
                <td>{spanLabel(item.date)}</td>
                <td>{item.status === 'PENDING_APPROVAL' ? 'Pending approval' : 'Draft'}</td>
                <td className="row-actions-cell">
                  <RowActions
                    label={item.title}
                    disabled={busy}
                    actions={[
                      {
                        label: item.status === 'PENDING_APPROVAL' ? 'Approve' : 'Publish',
                        icon: Check,
                        hidden: !canPublish,
                        onSelect: () => {
                          void move(item, 'publish', 'Event published.');
                        },
                      },
                      {
                        label: 'Reject',
                        icon: Undo2,
                        hidden: !(canPublish && item.status === 'PENDING_APPROVAL'),
                        onSelect: () => {
                          void move(item, 'reject', 'Event sent back to draft.');
                        },
                      },
                      {
                        label: 'Submit for approval',
                        icon: Send,
                        hidden: !(!canPublish && item.status === 'DRAFT'),
                        onSelect: () => {
                          void move(item, 'submit', 'Submitted for approval.');
                        },
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
