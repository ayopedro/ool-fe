import { UserPlus } from 'lucide-react';

export function RequestBadge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="admin-status admin-status-requests">
      <UserPlus size={13} aria-hidden="true" />
      {count} {count === 1 ? 'request' : 'requests'}
    </span>
  );
}
