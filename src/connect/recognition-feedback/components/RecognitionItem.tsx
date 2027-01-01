import { useState } from 'react';
import { isLongPost } from '../../feed/feedFormat';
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
  clamp = true,
}: {
  item: Recognition;
  /** Clip a long message behind "See more". A recognition's own page shows it all. */
  clamp?: boolean;
  onUpdated?: (updated: Recognition) => void;
  onDeleted?: () => void;
}) {
  // One recipient says what it is ("· the group"); several are just named.
  const only = item.recipients.length === 1 ? item.recipients[0] : null;
  const recipientLabel = only ? (recipientLabels[only.type]?.noun ?? 'a church member') : null;
  const showEdit = Boolean(onUpdated) && item.canEdit;
  const showDelete = Boolean(onDeleted) && item.canDelete;
  const [expanded, setExpanded] = useState(false);
  const long = clamp && isLongPost(item.content);
  const clipped = long && !expanded;
  return (
    <li id={`recognition-${item.id}`}>
      <p className="recognition-recipient">
        For {item.recipient.name} {recipientLabel && <span>· {recipientLabel}</span>}
      </p>
      <p
        className={`recognition-content${clipped ? ' is-clipped' : ''}`}
        id={`recognition-content-${item.id}`}
      >
        {item.content}
      </p>
      {long && (
        <button
          className="recognition-see-more"
          type="button"
          aria-expanded={expanded}
          aria-controls={`recognition-content-${item.id}`}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'See less' : 'See more'}
        </button>
      )}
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
