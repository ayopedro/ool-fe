import type { Child } from '../../../common/children/types';
import { Loading } from '../../../common/components/Loading';
import { AdminChildCard } from './AdminChildCard';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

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
  if (error) return <ErrorState onRetry={reload}>{error}</ErrorState>;
  if (!items) return <Loading>Loading children…</Loading>;
  if (items.length === 0) return <EmptyState>{empty}</EmptyState>;
  return (
    <ul className="child-list">
      {items.map((child) => (
        <AdminChildCard key={child.id} child={child} canEdit={canEdit} />
      ))}
    </ul>
  );
}
