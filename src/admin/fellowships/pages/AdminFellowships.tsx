import { useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Modal } from '../../../common/components/Modal';
import { CreateFellowshipForm } from '../components/CreateFellowshipForm';
import type { Fellowship } from '../../../common/fellowships/api/types';
import '../../dashboard/pages/AdminDashboard.css';
import '../../../common/fellowships/pages/Fellowships.css';
import { EditFellowship } from '../components/EditFellowship';
import { FellowshipMembers } from '../components/FellowshipMembers';
import { FellowshipRow } from '../components/FellowshipRow';
import '../../groups/pages/AdminGroups.css';
import { useAdminFellowshipList } from '../../../common/fellowships/queries';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

export function AdminFellowships() {
  const { user, loading } = useAuth();
  const canCreate = hasAdminScope(user, 'fellowships:create');
  const canManage = hasAdminScope(user, 'fellowships:manage');
  const list = useAdminFellowshipList();
  const { items, error, reload } = list;
  const cursor = list.hasMore;
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Fellowship | null>(null);
  const [viewing, setViewing] = useState<Fellowship | null>(null);
  const [busy, setBusy] = useState(false);

  async function loadMore() {
    if (busy) return;
    setBusy(true);
    const failed = await list.loadMore('More fellowships could not be loaded.');
    if (failed) toast.error(failed);
    setBusy(false);
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Community"
        title="House fellowships"
        description="Start and manage house fellowships. Leaders and fellowship administrators approve members."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : (
        <div className="admin-groups">
          <div className="admin-toolbar">
            <span className="admin-toolbar-count">
              {items
                ? `${items.length}${cursor ? '+' : ''} ${items.length === 1 ? 'fellowship' : 'fellowships'}`
                : ''}
            </span>
            <Link className="admin-outline-button" to="/portal/fellowships">
              View in the portal
            </Link>
            {canCreate && (
              <button className="btn btn-small" type="button" onClick={() => setCreating(true)}>
                <Plus size={16} aria-hidden="true" />
                New fellowship
              </button>
            )}
          </div>
          {error && (
            <ErrorState size="inline" onRetry={reload}>
              {error}
            </ErrorState>
          )}
          {!items && !error && <Loading>Loading fellowships…</Loading>}
          {items?.length === 0 && (
            <EmptyState
              title="No house fellowships yet"
              action={
                <>
                  {canCreate && (
                    <button
                      className="btn btn-small"
                      type="button"
                      onClick={() => setCreating(true)}
                    >
                      <Plus size={16} aria-hidden="true" />
                      New fellowship
                    </button>
                  )}
                </>
              }
            >
              Start the first one and choose who will lead it.
            </EmptyState>
          )}
          {items && items.length > 0 && (
            <div
              className="admin-panel admin-table-scroll"
              tabIndex={0}
              role="region"
              aria-label="House fellowships"
            >
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Fellowship</th>
                    <th scope="col">Meets</th>
                    <th scope="col">Members</th>
                    <th scope="col">Leader</th>
                    <th scope="col" className="table-actions-cell">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <FellowshipRow
                      key={item.id}
                      item={item}
                      canManage={canManage}
                      onMembers={() => setViewing(item)}
                      onEdit={() => setEditing(item)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {cursor && (
            <button
              className="admin-outline-button"
              type="button"
              disabled={busy}
              onClick={() => {
                void loadMore();
              }}
            >
              {busy ? 'Loading…' : 'Load more'}
            </button>
          )}
        </div>
      )}
      {creating && (
        <Modal
          open
          size="large"
          title="Start a house fellowship"
          description="Members ask to join; the leader or a fellowship administrator approves them. Members can belong to more than one house fellowship."
          onClose={() => setCreating(false)}
        >
          <CreateFellowshipForm
            onCancel={() => setCreating(false)}
            onCreated={(fellowship) => {
              setCreating(false);
              list.setItems((current) =>
                [...current.filter((item) => item.id !== fellowship.id), fellowship].sort((a, b) =>
                  a.name.localeCompare(b.name),
                ),
              );
            }}
          />
        </Modal>
      )}
      {viewing && (
        <Modal
          open
          size="large"
          title={`Members of ${viewing.name}`}
          description="Approve join requests, choose the leader and remove members."
          onClose={() => {
            setViewing(null);
            reload();
          }}
        >
          <FellowshipMembers key={viewing.id} fellowship={viewing} canLead={canManage} />
        </Modal>
      )}
      {editing && (
        <Modal
          open
          size="large"
          title={`Edit ${editing.name}`}
          description="Update the fellowship&rsquo;s details and leader."
          onClose={() => setEditing(null)}
        >
          <EditFellowship
            fellowship={editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              reload();
            }}
          />
        </Modal>
      )}
    </div>
  );
}
