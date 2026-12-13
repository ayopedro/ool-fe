import { useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import './AdminDashboard.css';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Pagination } from '../../../common/components/Pagination';
import { PAGE_SIZE } from '../../../common/components/pageSize';
import { ActivityFeed } from '../components/ActivityFeed';
import { actionName } from '../activityActions';
import '../components/ActivityFeed.css';
import { useAuditEvents, useAuditActions } from '../queries';

const limit = PAGE_SIZE;

export function AdminAudit() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'audit:read');
  const [offset, setOffset] = useState(0);
  const [action, setAction] = useState('');
  // One person's trail, page visits included: where they went and where they got stuck.
  const [person, setPerson] = useState<{ id: string; name: string } | null>(null);
  // The action filter still works without counts, so a failure just leaves it short.
  const actions = useAuditActions(allowed).data ?? null;
  const query = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (action) query.set('action', action);
  if (person) query.set('userId', person.id);
  const {
    data: events,
    error,
    reload,
  } = useAuditEvents(query, limit, offset, action, person?.id, allowed);

  const options = [...(actions ?? [])].sort((a, b) =>
    actionName(a.action).localeCompare(actionName(b.action)),
  );
  const reset = (apply: () => void) => {
    setOffset(0);
    apply();
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Administration"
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
              <button type="button" onClick={reload}>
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
                            const chosen = { id: item.userId, name: item.actor };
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
                onPage={(next) => setOffset((next - 1) * limit)}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
