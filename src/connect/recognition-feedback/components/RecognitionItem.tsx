import type { Recognition } from '../../../common/recognition-feedback/api/recognition-feedback';
import { recipientLabels, dateLabel } from '../format';
import { DeleteRecognition } from './DeleteRecognition';
import { EditRecognition } from './EditRecognition';

/**
 * One recognition. Its author sees Edit (when `onUpdated` is given); its author and feed
 * moderators see Delete (when `onDeleted` is given).
 */
export function RecognitionItem({
  item,
  onUpdated,
  onDeleted,
}: {
  item: Recognition;
  onUpdated?: (updated: Recognition) => void;
  onDeleted?: () => void;
}) {
  // One recipient says what it is ("· the group"); several are just named.
  const only = item.recipients.length === 1 ? item.recipients[0] : null;
  const recipientLabel = only ? (recipientLabels[only.type]?.noun ?? 'a church member') : null;
  const showEdit = Boolean(onUpdated) && item.canEdit;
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
      {(showEdit || showDelete) && (
        <div className="recognition-actions">
          {showEdit && onUpdated && <EditRecognition recognition={item} onUpdated={onUpdated} />}
          {showDelete && onDeleted && <DeleteRecognition id={item.id} onDeleted={onDeleted} />}
        </div>
      )}
    </li>
  );
}
