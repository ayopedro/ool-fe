import { STATUS_LABELS, type NewcomerStatus } from '../../../common/newcomers/api/newcomers';

export function StatusPill({ status }: { status: NewcomerStatus }) {
  return (
    <span className={`newcomer-status is-${status.toLowerCase().replace('_', '-')}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
