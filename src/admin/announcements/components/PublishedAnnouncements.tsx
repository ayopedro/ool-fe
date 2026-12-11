import { Eye, Trash2 } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { RowActions } from '../../components/RowActions';
import { useContent } from '../../../common/content/ContentContext';
import type { AnnouncementAdmin } from '../useAnnouncementAdmin';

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
        <p className="admin-empty" role="alert">
          Could not load published announcements.{' '}
          <button className="admin-outline-button" type="button" onClick={retryCommunity}>
            Try again
          </button>
        </p>
      ) : announcements.length === 0 ? (
        <p className="admin-empty">No published announcements.</p>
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
                    <span className="admin-clamp">{item.body}</span>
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
