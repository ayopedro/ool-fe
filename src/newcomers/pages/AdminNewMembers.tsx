import { useState } from 'react';
import { Pagination } from '../../components/Pagination';
import { useSearchParams } from 'react-router-dom';
import { HandHeart, Plus, Search } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Loading } from '../../components/Loading';
import { formatDateTime } from '../../lib/dates';
import { interestLabel, listNewcomers, STATUS_LABELS } from '../api/newcomers';
import type { NewcomerStatus } from '../api/newcomers';
import { NewcomerInsights } from '../components/NewcomerInsights';
import { useLoad } from '../../hooks/useLoad';
import { keepPreviousData } from '@tanstack/react-query';
import { queryClient } from '../../lib/queryClient';
import '../../site/pages/NewHere.css';
import './AdminNewMembers.css';
import { StatusPill } from '../components/StatusPill';
import { statuses } from '../statuses';
import { AddNewMember } from '../components/AddNewMember';
import { NewMemberDetail } from '../components/NewMemberDetail';

/** The follow-up team's list of new members and first-time visitors. */
export function AdminNewMembers() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'newcomers:manage');
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState<NewcomerStatus | ''>('NEW');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [mine, setMine] = useState(false);
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const openId = params.get('open');

  // Keep the last page while the next loads, so the counts stay put.
  const list = useLoad(
    ['newcomers', 'list', status, search, mine, page],
    () => listNewcomers({ status: status || undefined, search, mine, page }),
    'New members could not be loaded.',
    { enabled: allowed, placeholderData: keepPreviousData },
  );
  const current = { value: list.query.isPlaceholderData ? null : list.data, error: list.error };
  // The list, its counts and the insights all change together.
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['newcomers'] });
  };
  const open = (id: string | null) =>
    setParams((existing) => {
      const next = new URLSearchParams(existing);
      if (id) next.set('open', id);
      else next.delete('open');
      return next;
    });

  return (
    <div className="admin-page new-members">
      <AdminPageHeader
        eyebrow="PASTORAL CARE"
        title="New members"
        description="First-time visitors and new members to welcome and follow up. Keep notes, mark progress and invite them to Oasis Connect."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : !allowed ? (
        <p className="newsletter-feedback">The “Follow up new members” permission is required.</p>
      ) : (
        <>
          <div className="admin-toolbar">
            <form
              className="new-members-search"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                setPage(1);
                setSearch(query.trim());
              }}
            >
              <Search size={17} aria-hidden="true" />
              <label className="sr-only" htmlFor="new-members-search">
                Search new members
              </label>
              <input
                id="new-members-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Name, email, phone or area"
              />
            </form>
            <label className="admin-switch">
              <input
                type="checkbox"
                checked={mine}
                onChange={(event) => {
                  setPage(1);
                  setMine(event.target.checked);
                }}
              />{' '}
              Assigned to me
            </label>
            <button className="btn btn-small" type="button" onClick={() => setAdding(true)}>
              <Plus size={16} aria-hidden="true" />
              Add a new member
            </button>
          </div>
          <NewcomerInsights />
          <div className="new-members-tabs" role="tablist" aria-label="Filter by progress">
            {(['', ...statuses] as const).map((value) => (
              <button
                key={value || 'all'}
                type="button"
                role="tab"
                aria-selected={status === value}
                onClick={() => {
                  setPage(1);
                  setStatus(value);
                }}
              >
                {value ? STATUS_LABELS[value] : 'All'}
                {value && list.data?.statusCounts[value] ? (
                  <span>{list.data.statusCounts[value]}</span>
                ) : null}
              </button>
            ))}
          </div>
          {current.error ? (
            <p role="alert">
              {current.error}{' '}
              <button className="admin-outline-button" type="button" onClick={list.reload}>
                Try again
              </button>
            </p>
          ) : !current.value ? (
            <Loading>Loading new members…</Loading>
          ) : current.value.data.length === 0 ? (
            <div className="admin-empty-state">
              <h2>{status === 'NEW' ? 'Everyone has been contacted' : 'No one here yet'}</h2>
              <p>New members who fill in the website form, or that you add, appear here.</p>
            </div>
          ) : (
            <ul className="new-members-list">
              {current.value.data.map((person) => (
                <li key={person.id}>
                  <button type="button" onClick={() => open(person.id)}>
                    <span className="new-members-avatar" aria-hidden="true">
                      {`${person.firstName[0] ?? ''}${person.lastName[0] ?? ''}`.toUpperCase()}
                    </span>
                    <span className="new-members-main">
                      <strong>
                        {person.name}
                        {person.wantsVisit && (
                          <span className="new-members-flag">
                            <HandHeart size={13} aria-hidden="true" />
                            Wants a call or visit
                          </span>
                        )}
                      </strong>
                      <small>
                        {[person.email, person.phone, person.area].filter(Boolean).join(' · ')}
                      </small>
                      {person.interests.length > 0 && (
                        <span className="new-members-interests">
                          {person.interests.map((item) => (
                            <span key={item}>{interestLabel(item)}</span>
                          ))}
                        </span>
                      )}
                    </span>
                    <span className="new-members-meta">
                      <StatusPill status={person.status} />
                      <small>
                        {person.assignedTo ? `With ${person.assignedTo.name}` : 'Not assigned'}
                      </small>
                      <small>
                        {formatDateTime(person.createdAt)}
                        {person.source === 'team' ? ' · added by the team' : ''}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {current.value && (
            <Pagination
              page={current.value.page}
              totalPages={current.value.totalPages}
              total={current.value.total}
              label="New member pages"
              onPage={setPage}
            />
          )}
        </>
      )}
      {adding && (
        <AddNewMember
          onClose={() => setAdding(false)}
          onAdded={(person) => {
            setAdding(false);
            refresh();
            open(person.id);
          }}
        />
      )}
      {openId && allowed && (
        <NewMemberDetail key={openId} id={openId} onClose={() => open(null)} onChanged={refresh} />
      )}
    </div>
  );
}
