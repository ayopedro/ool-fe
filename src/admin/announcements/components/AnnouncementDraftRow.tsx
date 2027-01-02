import { Link } from 'react-router-dom';
import { Check, Eye, Pencil, Send, Trash2, Undo2 } from 'lucide-react';
import { RowActions } from '../../components/RowActions';
import { useContent } from '../../../common/content/ContentContext';
import type { Announcement } from '../../../common/content/community';
import { announcementEventPath } from '../../../common/content/announcementEvent';
import type { AnnouncementAdmin } from '../useAnnouncementAdmin';
import { plainEmphasis } from '../../../common/text/emphasis';

type Props = { draft: Announcement; admin: AnnouncementAdmin };

/** One unpublished announcement, with what the signed-in admin can do to it. */
export function AnnouncementDraftRow({ draft, admin }: Props) {
  const {
    content: { events },
    eventsStatus,
  } = useContent();
  const { canWrite, canPublish, busy, editing } = admin;
  const eventPath = announcementEventPath(draft.eventId, events);
  const pending = draft.status === 'PENDING_APPROVAL';
  return (
    <tr>
      <th scope="row">{draft.title}</th>
      <td>
        <span className="admin-clamp">{plainEmphasis(draft.body)}</span>
        {eventPath && (
          <Link className="link" to={eventPath} target="_blank" rel="noopener noreferrer">
            View event
          </Link>
        )}
        {draft.eventId && !eventPath && (
          <small>
            {eventsStatus === 'loading'
              ? 'Checking linked event…'
              : eventsStatus === 'error' || eventsStatus === 'unavailable'
                ? 'Could not check the linked event.'
                : 'Event link available when the event is published and visible.'}
          </small>
        )}
      </td>
      <td>{pending ? 'Pending approval' : 'Draft'}</td>
      <td className="row-actions-cell">
        <RowActions
          label={draft.title}
          disabled={busy}
          actions={[
            { label: 'View', icon: Eye, onSelect: () => admin.setViewing(draft) },
            {
              label: 'Edit',
              icon: Pencil,
              hidden: !(canWrite && draft.status === 'DRAFT'),
              disabled: Boolean(editing),
              onSelect: () => admin.edit(draft),
            },
            {
              label: pending ? 'Approve' : 'Publish',
              icon: Check,
              hidden: !canPublish,
              onSelect: () => {
                void admin.publish(draft);
              },
            },
            {
              label: 'Reject',
              icon: Undo2,
              hidden: !(canPublish && pending),
              onSelect: () => {
                void admin.move(draft, 'reject');
              },
            },
            {
              label: 'Submit for approval',
              icon: Send,
              hidden: !(!canPublish && canWrite && draft.status === 'DRAFT'),
              onSelect: () => {
                void admin.move(draft, 'submit');
              },
            },
            {
              label: 'Delete',
              icon: Trash2,
              danger: true,
              hidden: !canWrite,
              disabled: Boolean(editing),
              onSelect: () => {
                void admin.remove(draft);
              },
            },
          ]}
        />
      </td>
    </tr>
  );
}
