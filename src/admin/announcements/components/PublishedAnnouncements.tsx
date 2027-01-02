import { Eye, Trash2 } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { RowActions } from '../../components/RowActions';
import { useContent } from '../../../common/content/ContentContext';
import type { AnnouncementAdmin } from '../useAnnouncementAdmin';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';
import { plainEmphasis } from '../../../common/text/emphasis';

/** Announcements everyone can see. */
export function PublishedAnnouncements({ admin }: { admin: AnnouncementAdmin }) {
  const { announcements, announcementsStatus, retryCommunity } = useContent();
  const { canWrite, busy, editing } = admin;
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>Published announcements</h2>
          <p>Visible to everyone.</p>
        </div>
      </div>
      {announcementsStatus === 'loading' ? (
        <Loading className="admin-empty">Loading announcements…</Loading>
      ) : announcementsStatus === 'error' ? (
        <ErrorState
          title="Could not load published announcements"
          size="inline"
          onRetry={retryCommunity}
        />
      ) : announcements.length === 0 ? (
        <EmptyState size="inline">No published announcements.</EmptyState>
      ) : (
        <div
          className="admin-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Published announcements"
        >
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Message</th>
                <th scope="col" className="row-actions-cell">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {announcements.map((item) => (
                <tr key={item.id}>
                  <th scope="row">{item.title}</th>
                  <td>
                    <span className="admin-clamp">{plainEmphasis(item.body)}</span>
                  </td>
                  <td className="row-actions-cell">
                    <RowActions
                      label={item.title}
                      disabled={busy}
                      actions={[
                        { label: 'View', icon: Eye, onSelect: () => admin.setViewing(item) },
                        {
                          label: 'Delete',
                          icon: Trash2,
                          danger: true,
                          hidden: !canWrite,
                          disabled: Boolean(editing),
                          onSelect: () => {
                            void admin.remove(item);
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
      )}
    </section>
  );
}
