import { Check, Pencil, Send, Undo2 } from 'lucide-react';
import { useContent } from '../../../common/content/ContentContext';
import { announcementEventPath } from '../../../common/content/announcementEvent';
import type { AnnouncementAdmin } from '../useAnnouncementAdmin';
import { AnnouncementPreview } from './AnnouncementPreview';

/** The announcement being read in full, with the review actions for a draft. */
export function AnnouncementReview({ admin }: { admin: AnnouncementAdmin }) {
  const {
    content: { events },
  } = useContent();
  const { viewing, canWrite, canPublish, busy, editing, setViewing } = admin;
  if (!viewing) return null;
  // Close the preview before acting on what it showed.
  const then = (act: () => void) => () => {
    setViewing(null);
    act();
  };
  return (
    <AnnouncementPreview
      announcement={viewing}
      eventPath={announcementEventPath(viewing.eventId, events)}
      busy={busy}
      onClose={() => setViewing(null)}
      actions={
        viewing.status === 'PUBLISHED' ? null : (
          <>
            {canWrite && viewing.status === 'DRAFT' && (
              <button
                className="admin-outline-button"
                type="button"
                disabled={busy || Boolean(editing)}
                onClick={then(() => admin.edit(viewing))}
              >
                <Pencil size={15} aria-hidden="true" />
                Edit
              </button>
            )}
            {canPublish && viewing.status === 'PENDING_APPROVAL' && (
              <button
                className="admin-outline-button"
                type="button"
                disabled={busy}
                onClick={then(() => void admin.move(viewing, 'reject'))}
              >
                <Undo2 size={15} aria-hidden="true" />
                Reject
              </button>
            )}
            {!canPublish && canWrite && viewing.status === 'DRAFT' && (
              <button
                className="btn btn-small"
                type="button"
                disabled={busy}
                onClick={then(() => void admin.move(viewing, 'submit'))}
              >
                <Send size={15} aria-hidden="true" />
                Submit for approval
              </button>
            )}
            {canPublish && (
              <button
                className="btn btn-small"
                type="button"
                disabled={busy}
                onClick={then(() => void admin.publish(viewing))}
              >
                <Check size={15} aria-hidden="true" />
                {viewing.status === 'PENDING_APPROVAL' ? 'Approve and publish' : 'Publish'}
              </button>
            )}
          </>
        )
      }
    />
  );
}
