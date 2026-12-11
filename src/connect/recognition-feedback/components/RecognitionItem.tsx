import type { Recognition } from '../../../common/recognition-feedback/api/recognition-feedback';
import { recipientLabels, dateLabel } from '../format';

export function RecognitionItem({ item }: { item: Recognition }) {
  const recipientLabel = recipientLabels[item.recipient.type]?.noun ?? 'a church member';
  return (
    <li id={`recognition-${item.id}`}>
      <p className="recognition-recipient">
        For {item.recipient.name} <span>· {recipientLabel}</span>
      </p>
      <p className="recognition-content">{item.content}</p>
      <div className="recognition-meta">
        <span>{item.authorName ? `Shared by ${item.authorName}` : 'Shared anonymously'}</span>
        <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
      </div>
    </li>
  );
}
