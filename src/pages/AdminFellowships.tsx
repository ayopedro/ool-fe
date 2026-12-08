import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { CalendarClock, ExternalLink, MapPin, Pencil, Plus, Users } from 'lucide-react';
import { RowActions } from '../components/RowActions';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { Modal } from '../components/Modal';
import { CreateFellowshipForm } from '../fellowships/CreateFellowshipForm';
import { getMeetingLocation, listFellowships } from '../fellowships/api';
import type { Fellowship } from '../fellowships/api';
import './Fellowships.css';

const days = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
const modes = {
  ONLINE: 'Online',
  IN_PERSON: 'In person',
  HYBRID: 'Online and in person',
} as const;

export function AdminFellowships() {
  const { user, loading } = useAuth();
  const canCreate = hasAdminScope(user, 'fellowships:create');
  const canManage = hasAdminScope(user, 'fellowships:manage');
  const [items, setItems] = useState<Fellowship[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Fellowship | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    listFellowships('')
      .then((page) => {
        if (active) {
          setItems(page.items);
          setCursor(page.nextCursor);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Fellowships could not be loaded.');
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  async function loadMore() {
    if (!cursor || busy) return;
    setBusy(true);
    try {
      const page = await listFellowships('', cursor);
      setItems((current) => [...(current ?? []), ...page.items]);
      setCursor(page.nextCursor);
    } catch (failure) {
      toast.error(
        failure instanceof Error ? failure.message : 'More fellowships could not be loaded.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="COMMUNITY"
        title="House fellowships"
        description="Start and manage house fellowships. Leaders and fellowship administrators approve members."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : (
        <>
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
            <p role="alert">
              {error}{' '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setAttempt((n) => n + 1);
                }}
              >
                Try again
              </button>
            </p>
          )}
          {!items && !error && <Loading>Loading fellowships…</Loading>}
          {items?.length === 0 && (
            <div className="admin-empty-state">
              <h2>No house fellowships yet</h2>
              <p>Start the first one and choose who will lead it.</p>
              {canCreate && (
                <button className="btn btn-small" type="button" onClick={() => setCreating(true)}>
                  <Plus size={16} aria-hidden="true" />
                  New fellowship
                </button>
              )}
            </div>
          )}
          {items && items.length > 0 && (
            <div className="cms-list">
              {items.map((item) => (
                <article className="cms-row" key={item.id}>
                  <div className="cms-row-main">
                    <h2>{item.name}</h2>
                    <p className="admin-fellowship-facts">
                      <span>
                        <MapPin size={14} aria-hidden="true" />
                        {item.area}
                      </span>
                      <span>
                        <CalendarClock size={14} aria-hidden="true" />
                        {days[item.meetingDayOfWeek] ?? 'Weekly'} at {item.meetingStartTime} ·{' '}
                        {modes[item.meetingMode]}
                      </span>
                      <span>
                        <Users size={14} aria-hidden="true" />
                        {item.memberCount} {item.memberCount === 1 ? 'member' : 'members'} ·{' '}
                        {item.leader ? `Led by ${item.leader.displayName}` : 'No leader assigned'}
                      </span>
                    </p>
                  </div>
                  <RowActions
                    label={item.name}
                    actions={[
                      {
                        label: 'Edit',
                        icon: Pencil,
                        hidden: !canManage,
                        onSelect: () => setEditing(item),
                      },
                      {
                        label: 'Open',
                        icon: ExternalLink,
                        to: `/portal/fellowships/${encodeURIComponent(item.id)}`,
                      },
                    ]}
                  />
                </article>
              ))}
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
        </>
      )}
      {creating && (
        <Modal
          open
          size="large"
          title="Start a house fellowship"
          description="Members ask to join; the leader or a fellowship administrator approves them. Each member belongs to one house fellowship."
          onClose={() => setCreating(false)}
        >
          <CreateFellowshipForm
            onCancel={() => setCreating(false)}
            onCreated={(fellowship) => {
              setCreating(false);
              setItems((current) =>
                [...(current ?? []).filter((item) => item.id !== fellowship.id), fellowship].sort(
                  (a, b) => a.name.localeCompare(b.name),
                ),
              );
            }}
          />
        </Modal>
      )}
      {editing && (
        <Modal
          open
          size="large"
          title={`Edit ${editing.name}`}
          description="Update the fellowship’s details and leader."
          onClose={() => setEditing(null)}
        >
          <EditFellowship
            fellowship={editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              setAttempt((n) => n + 1);
            }}
          />
        </Modal>
      )}
    </div>
  );
}

function EditFellowship({
  fellowship,
  onCancel,
  onSaved,
}: {
  fellowship: Fellowship;
  onCancel: () => void;
  onSaved: (fellowship: Fellowship) => void;
}) {
  const [location, setLocation] = useState<{ address: string | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    getMeetingLocation(fellowship.id)
      .then((value) => {
        if (active) setLocation(value);
      })
      .catch((failure: unknown) => {
        if (active)
          setError(
            failure instanceof Error ? failure.message : 'Meeting location could not be loaded.',
          );
      });
    return () => {
      active = false;
    };
  }, [fellowship.id, attempt]);
  if (error)
    return (
      <div role="alert">
        <p>{error}</p>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  if (!location) return <Loading>Loading fellowship details…</Loading>;
  return (
    <CreateFellowshipForm
      fellowship={fellowship}
      address={location.address}
      onCancel={onCancel}
      onCreated={onSaved}
    />
  );
}
