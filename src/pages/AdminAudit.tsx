import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import './AdminDashboard.css';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { Pagination } from '../components/Pagination';
import { PAGE_SIZE } from '../components/pageSize';
import { ActivityFeed } from '../admin/ActivityFeed';
import { actionName } from '../admin/activityActions';
import '../admin/ActivityFeed.css';

type AuditEvent = {
  id: string;
  action: string;
  userId: string;
  actor?: string;
  targetLabel?: string | null;
  targetId?: string | null;
  createdAt: string;
};
type ActionCount = { action: string; count: number };
const limit = PAGE_SIZE;

export function AdminAudit() {
  const { user, loading, request } = useAuth();
  const allowed = hasAdminScope(user, 'audit:read');
  const [offset, setOffset] = useState(0);
  const [action, setAction] = useState('');
  // One person's trail, page visits included: where they went and where they got stuck.
  const [person, setPerson] = useState<{ id: string; name: string } | null>(null);
  const [actions, setActions] = useState<ActionCount[] | null>(null);
  const [events, setEvents] = useState<AuditEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    request<ActionCount[]>('audit/actions')
      .then((data) => {
        if (active) setActions(data);
      })
      .catch(() => {
        if (active) setActions([]);
      });
    return () => {
      active = false;
    };
  }, [allowed, request]);

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    const query = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });
    if (action) query.set('action', action);
    if (person) query.set('userId', person.id);
    request<AuditEvent[]>(`audit?${query}`)
      .then((data) => {
        if (active) {
          setEvents(data);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Could not load audit events.');
      });
    return () => {
      active = false;
    };
  }, [allowed, request, offset, action, person, attempt]);

  const options = [...(actions ?? [])].sort((a, b) =>
    actionName(a.action).localeCompare(actionName(b.action)),
  );
  const reset = (apply: () => void) => {
    setEvents(null);
    setOffset(0);
    apply();
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="ADMINISTRATION"
        title="Audit log"
        description="Everything people do in Oasis Connect, newest first. Choose a name to follow one person, including the pages they opened, to see where they got stuck."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : !allowed ? (
        <p role="alert">The audit:read permission is required.</p>
      ) : (
        <>
          <div className="admin-audit-filters">
            <label>
              Action
              <select
                value={action}
                onChange={(event) => {
                  const value = event.target.value;
                  reset(() => setAction(value));
                }}
              >
                <option value="">All actions</option>
                {options.map((item) => (
                  <option key={item.action} value={item.action}>
                    {actionName(item.action)} ({item.count})
                  </option>
                ))}
              </select>
            </label>
            {person && (
              <p className="admin-audit-person">
                Showing <strong>{person.name}</strong>{' '}
                <button
                  className="admin-outline-button"
                  type="button"
                  onClick={() => reset(() => setPerson(null))}
                >
                  Everyone
                </button>
              </p>
            )}
            {action && (
              <button
                className="admin-outline-button"
                type="button"
                onClick={() => reset(() => setAction(''))}
              >
                Clear filter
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
          {!events && !error && <Loading>Loading audit events…</Loading>}
          {events && (
            <>
              <section className="admin-panel admin-audit-feed" aria-label="Audit events">
                <ActivityFeed
                  items={events.map((event) => ({
                    id: event.id,
                    action: event.action,
                    actor: event.actor ?? 'Someone',
                    userId: event.userId,
                    target: event.targetLabel,
                    createdAt: event.createdAt,
                  }))}
                  empty={
                    person
                      ? `Nothing from ${person.name} on this page.`
                      : action
                        ? 'No events of this kind on this page.'
                        : 'No audit events on this page.'
                  }
                  onPerson={
                    person
                      ? undefined
                      : (item) => {
                          if (item.userId) {
                            const chosen = {
                              id: item.userId,
                              name: item.actor,
                            };
                            reset(() => setPerson(chosen));
                          }
                        }
                  }
                />
              </section>
              <Pagination
                page={offset / limit + 1}
                hasNext={events.length === limit}
                label="Audit log pages"
                onPage={(next) => {
                  setEvents(null);
                  setOffset((next - 1) * limit);
                }}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
