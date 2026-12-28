import { useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import type { AnnouncementAdmin } from '../useAnnouncementAdmin';
import { AnnouncementDraftRow } from './AnnouncementDraftRow';
import { EmptyState } from '../../../common/components/StateMessage';

type Queue = 'all' | 'DRAFT' | 'PENDING_APPROVAL';

/** Drafts and announcements waiting for approval. */
export function AnnouncementDrafts({ admin }: { admin: AnnouncementAdmin }) {
  const [queue, setQueue] = useState<Queue>('all');
  const { drafts, draftsLoading, draftsError, canPublish } = admin;
  const shown = queue === 'all' ? drafts : drafts.filter((item) => item.status === queue);
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>Drafts and approvals</h2>
          <p>
            Drafts are private until published.{' '}
            {canPublish
              ? 'Approve or reject pending ones.'
              : 'Submit drafts for approval to have them published.'}
          </p>
        </div>
        <label className="admin-filter">
          Show{' '}
          <select value={queue} onChange={(event) => setQueue(event.target.value as Queue)}>
            <option value="all">All</option>
            <option value="DRAFT">Drafts</option>
            <option value="PENDING_APPROVAL">
              Pending approval ({drafts.filter((item) => item.status === 'PENDING_APPROVAL').length}
              )
            </option>
          </select>
        </label>
      </div>
      {draftsLoading ? (
        <Loading className="admin-empty">Loading drafts…</Loading>
      ) : draftsError ? null : shown.length === 0 ? (
        <EmptyState size="inline">
          {queue === 'PENDING_APPROVAL' ? 'Nothing is waiting for approval.' : 'No drafts yet.'}
        </EmptyState>
      ) : (
        <div
          className="admin-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Announcement drafts"
        >
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Message</th>
                <th scope="col">Status</th>
                <th scope="col" className="row-actions-cell">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((draft) => (
                <AnnouncementDraftRow key={draft.id} draft={draft} admin={admin} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
