import type { Announcement } from '../../../common/content/community';
import { formatEventDate } from '../../../common/content/events';
import { clockLabel } from '../../../common/content/eventTime';
import { Modal } from '../../../common/components/Modal';
import { isStreamUrl } from '../../../common/content/livestream';
import { Link } from 'react-router-dom';
import { EmphasisText } from '../../../common/text/EmphasisText';

const STATUS_LABELS: Record<Announcement['status'], string> = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending approval',
  PUBLISHED: 'Published',
};

/** The whole announcement, as members will see it, with the reviewer's decisions underneath. */
export function AnnouncementPreview({
  announcement,
  eventPath,
  busy,
  actions,
  onClose,
}: {
  announcement: Announcement;
  eventPath: string | null;
  busy: boolean;
  actions: React.ReactNode;
  onClose: () => void;
}) {
  const when = [
    announcement.date ? formatEventDate(announcement.date) : null,
    announcement.time && /^\d{2}:\d{2}$/.test(announcement.time)
      ? clockLabel(announcement.time)
      : null,
    announcement.location,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <Modal
      open
      size="large"
      title={announcement.title}
      description={STATUS_LABELS[announcement.status]}
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <button className="admin-outline-button" type="button" disabled={busy} onClick={onClose}>
            Close
          </button>
          {actions}
        </>
      }
    >
      <article className="announcement-preview">
        {when && <p className="announcement-preview-when">{when}</p>}
        {announcement.imageUrl && isStreamUrl(announcement.imageUrl) && (
          <img
            className="announcement-preview-image"
            src={announcement.imageUrl}
            alt={announcement.imageAlt ?? ''}
          />
        )}
        <p className="announcement-preview-body">
          <EmphasisText text={announcement.body} />
        </p>
        {eventPath && (
          <Link className="link" to={eventPath} target="_blank" rel="noopener noreferrer">
            View event
          </Link>
        )}
      </article>
    </Modal>
  );
}
