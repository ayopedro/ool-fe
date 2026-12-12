import type { Child } from '../../../common/children/types';
import { Loading } from '../../../common/components/Loading';
import { AdminChildCard } from './AdminChildCard';

/** A loaded list of children, or its loading, error and empty states. */
export function ChildList({
  items,
  error,
  reload,
  empty,
  canEdit,
}: {
  items: Child[] | null;
  error: string | null;
  reload: () => void;
  empty: string;
  canEdit: boolean;
}) {
  if (error)
    return (
      <div className="admin-empty-state" role="alert">
        <p>{error}</p>
        <button className="btn btn-small" type="button" onClick={reload}>
          Try again
        </button>
      </div>
    );
  if (!items) return <Loading>Loading children…</Loading>;
  if (items.length === 0)
    return (
      <div className="admin-empty-state">
        <p>{empty}</p>
      </div>
    );
  return (
    <ul className="child-list">
      {items.map((child) => (
        <AdminChildCard key={child.id} child={child} canEdit={canEdit} />
      ))}
    </ul>
  );
}
