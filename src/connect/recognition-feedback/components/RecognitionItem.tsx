import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import type { Recognition } from '../../../common/recognition-feedback/api/recognition-feedback';
import { recipientLabels, dateLabel } from '../format';
import { DeleteRecognition } from './DeleteRecognition';

/**
 * One recognition. `onDeleted` shows a delete button to whoever can delete it; `linkToAdd`
 * links to its page for adding people or groups.
 */
export function RecognitionItem({
  item,
  onDeleted,
  linkToAdd = false,
}: {
  item: Recognition;
  onDeleted?: () => void;
  linkToAdd?: boolean;
}) {
  // One recipient says what it is ("· the group"); several are just named.
  const only = item.recipients.length === 1 ? item.recipients[0] : null;
  const recipientLabel = only ? (recipientLabels[only.type]?.noun ?? 'a church member') : null;
  const showAdd = linkToAdd && item.canAddRecipients;
  const showDelete = Boolean(onDeleted) && item.canDelete;
  return (
    <li id={`recognition-${item.id}`}>
      <p className="recognition-recipient">
        For {item.recipient.name} {recipientLabel && <span>· {recipientLabel}</span>}
      </p>
      <p className="recognition-content">{item.content}</p>
      <div className="recognition-meta">
        <span>{item.authorName ? `Shared by ${item.authorName}` : 'Shared anonymously'}</span>
        <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
      </div>
      {(showAdd || showDelete) && (
        <div className="recognition-actions">
          {showAdd && (
            <Link
              className="recognition-text-button"
              to={`/portal/recognitions/${encodeURIComponent(item.id)}`}
            >
              <UserPlus size={16} aria-hidden="true" />
              Add people or groups
            </Link>
          )}
          {showDelete && onDeleted && <DeleteRecognition id={item.id} onDeleted={onDeleted} />}
        </div>
      )}
    </li>
  );
}
