import { STATUS_LABELS } from '../../../common/newcomers/api/newcomers';
import type { NewcomerStatus } from '../../../common/newcomers/api/newcomers';
import { statuses } from '../statuses';

export function NewcomerStatusTabs({
  status,
  counts,
  onStatus,
}: {
  status: NewcomerStatus | '';
  counts: Partial<Record<NewcomerStatus, number>> | undefined;
  onStatus: (status: NewcomerStatus | '') => void;
}) {
  return (
    <div className="new-members-tabs" role="tablist" aria-label="Filter by progress">
      {(['', ...statuses] as const).map((value) => (
        <button
          key={value || 'all'}
          type="button"
          role="tab"
          aria-selected={status === value}
          onClick={() => onStatus(value)}
        >
          {value ? STATUS_LABELS[value] : 'All'}
          {value && counts?.[value] ? <span>{counts[value]}</span> : null}
        </button>
      ))}
    </div>
  );
}
