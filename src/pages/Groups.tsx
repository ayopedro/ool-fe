import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { ChurchPhoneLink } from '../settings/ChurchPhone';
import { toast } from 'sonner';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { isWorker } from '../auth/permissions';
import { useConfirmation } from '../components/Confirmation';
import { useContent } from '../content/ContentContext';
import { useReveal } from '../hooks/useReveal';
import { usePortalPath } from '../hooks/usePortalPath';
import { GroupCard, GroupCover } from '../components/GroupCard';
import { ExploreHeading, YourMemberships } from '../components/YourMemberships';
import { useMyMemberships } from '../community/memberships';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  HandHelping,
  House,
  Phone,
  Search,
  Users,
} from 'lucide-react';
import { getGroupAccess, joinMode } from '../content/groupAccess';
import type { DirectoryKind } from '../content/directory';
import type { Entry } from '../content/schema';
import './ChurchPages.css';
import './Groups.css';

function DirectoryState({ kind }: { kind: DirectoryKind }) {
  const { directoryStatus, retryDirectory } = useContent();
  if (directoryStatus[kind] === 'loading') return <Loading>Loading {kind}…</Loading>;
  if (directoryStatus[kind] !== 'ready')
    return (
      <div role="alert">
        <p>Unable to load {kind}. Please try again.</p>
        <button className="btn" type="button" onClick={() => retryDirectory(kind)}>
          Try again
        </button>
      </div>
    );
  return null;
}

const accessFilters = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open to join' },
  { value: 'closed', label: 'Requires approval' },
  { value: 'information-only', label: 'Information only' },
] as const;

export function Groups({ kind = 'groups' }: { kind?: DirectoryKind }) {
  const portalPath = usePortalPath();
  const ref = useReveal<HTMLDivElement>();
  const { content, directoryStatus } = useContent();
  const [query, setQuery] = useState('');
  const [access, setAccess] = useState<(typeof accessFilters)[number]['value']>('all');
  const items = content[kind];
  const departments = kind === 'departments';
  const isPublicSite = portalPath('/groups') === '/groups';
  const mine = useMyMemberships(kind, !isPublicSite);
  const mineIds = new Set(
    (mine.items ?? [])
      .filter((item) => !item.pending)
      .flatMap((item) => [item.id, item.slug ?? '']),
  );
  const term = query.trim().toLowerCase();
  const visible = items
    .filter((item) => !mineIds.has(item.backendId ?? item.id) && !mineIds.has(item.id))
    .filter(
      (item) =>
        (!term ||
          [item.name, item.tagline, item.audience, item.description].some((value) =>
            value?.toLowerCase().includes(term),
          )) &&
        (departments || access === 'all' || item.access === access),
    );
  const availableFilters = accessFilters.filter(
    (filter) => filter.value === 'all' || items.some((item) => item.access === filter.value),
  );
  const noun = departments ? 'department' : 'group';
  // Already in every one: nothing left to explore.
  const inAll =
    !isPublicSite &&
    mine.items !== null &&
    items.length > 0 &&
    items.every((item) => mineIds.has(item.backendId ?? item.id) || mineIds.has(item.id));
  return (
    <div ref={ref} className="directory-page">
      <header
        className="church-page-hero directory-hero"
        data-eyebrow={departments ? 'Serve' : 'Belong'}
      >
        <h1>{departments ? 'Departments' : 'Our groups'}</h1>
        <p>
          {departments
            ? 'Find a place to serve alongside others in the life of the church.'
            : 'Find fellowship and a place to grow together.'}
        </p>
        {isPublicSite && (
          <nav className="directory-tabs" aria-label="Ways to connect">
            <Link to="/groups" aria-current={!departments ? 'page' : undefined}>
              <Users size={16} aria-hidden="true" />
              Groups
            </Link>
            <Link to="/departments" aria-current={departments ? 'page' : undefined}>
              <HandHelping size={16} aria-hidden="true" />
              Departments
            </Link>
            <Link to="/fellowships">
              <House size={16} aria-hidden="true" />
              House fellowships
            </Link>
          </nav>
        )}
      </header>
      <section className="section directory-body">
        {!isPublicSite && (
          <>
            <YourMemberships
              kind={kind}
              items={mine.items}
              error={mine.error}
              onRetry={mine.retry}
              hrefFor={(item) => portalPath(`/${kind}/${encodeURIComponent(item.slug ?? item.id)}`)}
            />
            {!inAll && <ExploreHeading kind={kind} />}
          </>
        )}
        <DirectoryState kind={kind} />
        {directoryStatus[kind] === 'ready' && !inAll && (
          <>
            {items.length > 0 && (
              <div className="directory-toolbar">
                <label className="directory-search">
                  <span className="sr-only">Search {kind}</span>
                  <Search size={18} aria-hidden="true" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={`Search ${kind}`}
                  />
                </label>
                {!departments && availableFilters.length > 2 && (
                  <div className="directory-filters" role="group" aria-label="Filter by membership">
                    {availableFilters.map((filter) => (
                      <button
                        key={filter.value}
                        type="button"
                        aria-pressed={access === filter.value}
                        onClick={() => setAccess(filter.value)}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                )}
                <p className="directory-count" role="status">
                  {visible.length} {visible.length === 1 ? noun : `${noun}s`}
                </p>
              </div>
            )}
            {visible.length > 0 && (
              <div className="group-grid" data-stagger key={`${term}|${access}`}>
                {visible.map((g) =>
                  isPublicSite ? (
                    <GroupCard
                      key={g.id}
                      group={g}
                      to={portalPath(`/${kind}/${encodeURIComponent(g.id)}`)}
                      label={departments ? 'View department' : 'View group'}
                    />
                  ) : (
                    <div className="group-card-with-action" key={g.id}>
                      <GroupCard
                        group={g}
                        to={portalPath(`/${kind}/${encodeURIComponent(g.id)}`)}
                        label={departments ? 'View department' : 'View group'}
                      />
                      {g.backendId &&
                        mine.items?.some((item) => item.pending && item.id === g.backendId) && (
                          <div className="group-card-action">
                            <span className="group-card-pending">
                              <Clock size={14} aria-hidden="true" />
                              Request pending
                            </span>
                          </div>
                        )}
                    </div>
                  ),
                )}
              </div>
            )}
            {items.length === 0 && (
              <div className="directory-empty">
                <h2>No {kind} are listed yet.</h2>
                <p>Please check back soon or contact the church to find out more.</p>
              </div>
            )}
            {items.length > 0 &&
              visible.length === 0 &&
              (term || access !== 'all' ? (
                <div className="directory-empty">
                  <h2>No {kind} match your search.</h2>
                  <button
                    className="link"
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setAccess('all');
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="directory-empty">
                  <h2>You’re part of every {noun} already.</h2>
                  <p>Thank you for being so involved.</p>
                </div>
              ))}
          </>
        )}
        {(departments || isPublicSite) && (
          <div className="directory-crosslinks">
            {departments ? (
              <Link to={portalPath('/groups')} className="directory-crosslink">
                <span aria-hidden="true">
                  <Users size={22} />
                </span>
                <span>
                  <p className="directory-switch">Looking for fellowship?</p>
                  <strong>Explore groups</strong>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            ) : (
              <Link to="/departments" className="directory-crosslink">
                <span aria-hidden="true">
                  <HandHelping size={22} />
                </span>
                <span>
                  <p className="directory-switch">Looking for a place to serve?</p>
                  <strong>Explore departments</strong>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}
            {!departments && isPublicSite && (
              <Link to={portalPath('/fellowships')} className="directory-crosslink">
                <span aria-hidden="true">
                  <House size={22} />
                </span>
                <span>
                  <p className="directory-switch">Looking for a local gathering?</p>
                  <strong>Explore house fellowships</strong>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export function GroupDetail({ kind = 'groups' }: { kind?: DirectoryKind }) {
  const portalPath = usePortalPath();
  const { slug } = useParams();
  const { content, directoryStatus } = useContent();
  if (directoryStatus[kind] !== 'ready')
    return (
      <div className="section page-top">
        <DirectoryState kind={kind} />
      </div>
    );
  const g = content[kind].find((item) => item.id === slug || item.backendId === slug);
  if (!g && kind === 'groups') {
    if (directoryStatus.departments !== 'ready')
      return (
        <div className="section page-top">
          <DirectoryState kind="departments" />
        </div>
      );
    if (content.departments.some((item) => item.id === slug))
      return <Navigate to={`/departments/${encodeURIComponent(slug ?? '')}`} replace />;
  }
  if (!g) return <Navigate to={portalPath(`/${kind}`)} replace />;
  return <DirectoryDetail kind={kind} group={g} />;
}

function DirectoryDetail({ kind, group: g }: { kind: DirectoryKind; group: Entry }) {
  const portalPath = usePortalPath();
  // Members in the portal join with the buttons here, so there's no need to call.
  const isPortal = portalPath('/') !== '/';
  const ref = useReveal<HTMLDivElement>();
  const { user } = useAuth();
  const access = kind === 'groups' ? getGroupAccess(g.access) : undefined;
  return (
    <div ref={ref} style={{ '--hue': g.hue || '40' } as React.CSSProperties}>
      <section className="group-hero">
        <div className="group-hero-copy">
          <Link to={portalPath(`/${kind}`)} className="directory-back">
            <ArrowLeft size={15} aria-hidden="true" />
            All {kind}
          </Link>
          <h1 data-reveal>{g.name}</h1>
          {(g.audience || access || g.gender) && (
            <div className="group-card-tags" data-reveal>
              {g.gender && (
                <span className="group-tag">{g.gender === 'MALE' ? 'Men' : 'Women'}</span>
              )}
              {g.audience && <span className="group-tag">{g.audience}</span>}
              {access && <span className={`group-tag group-tag-${g.access}`}>{access.label}</span>}
            </div>
          )}
          <p className="lead" data-reveal>
            {g.tagline}
          </p>
        </div>
        <GroupCover group={g} className="group-hero-image" />
      </section>
      <section className="section split group-detail">
        <div className="group-detail-copy" data-reveal>
          <h2>About</h2>
          <p>{g.description}</p>
          {g.activities && (
            <>
              <h3>What we do</h3>
              <ul className="group-activities">
                {g.activities
                  .split('\n')
                  .filter(Boolean)
                  .map((a, index) => (
                    <li key={index}>
                      <CheckCircle2 size={18} aria-hidden="true" />
                      {a}
                    </li>
                  ))}
              </ul>
            </>
          )}
        </div>
        <aside className="group-join-card" data-reveal>
          <h3>{access?.label ?? 'Get involved'}</h3>
          {g.leader && (
            <p className="group-leader">
              <span aria-hidden="true">{g.leader.trim().charAt(0).toUpperCase()}</span>
              <span>
                <small>Led by</small>
                {g.leader}
              </span>
            </p>
          )}
          <p>
            {access?.description ??
              (isPortal
                ? 'Ask to join and the department leader will be in touch.'
                : 'Contact the church to find out how to get involved.')}
          </p>
          {kind === 'groups' && g.backendId && joinMode(g.access) !== 'none' && (
            <GroupMembership
              key={`${g.backendId}:${user?.id ?? 'anonymous'}`}
              id={g.backendId}
              access={joinMode(g.access) === 'open' ? 'open' : 'closed'}
              returnTo={portalPath(`/groups/${encodeURIComponent(g.id)}`)}
            />
          )}
          {kind === 'departments' && g.backendId && (
            <DepartmentMembership
              key={`${g.backendId}:${user?.id ?? 'anonymous'}`}
              id={g.backendId}
              returnTo={portalPath(`/departments/${encodeURIComponent(g.id)}`)}
            />
          )}
          {!isPortal && (
            <ChurchPhoneLink className="btn">
              <Phone size={17} aria-hidden="true" />
              Call the church
            </ChurchPhoneLink>
          )}
        </aside>
      </section>
    </div>
  );
}

export function GroupMembership({
  id,
  access,
  returnTo,
}: {
  id: string;
  access: string;
  returnTo: string;
}) {
  const { user, loading, request } = useAuth();
  const confirm = useConfirmation();
  const [status, setStatus] = useState<'member' | 'pending' | 'none' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!user || loading) return;
    let active = true;
    Promise.all([
      request<{ id: string }[]>('groups/mine'),
      request<{ group: { id: string } }[]>('groups/my-requests'),
    ])
      .then(([groups, requests]) => {
        if (active) {
          setStatus(
            groups.some((group) => group.id === id)
              ? 'member'
              : requests.some((item) => item.group.id === id)
                ? 'pending'
                : 'none',
          );
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Could not load membership.');
      });
    return () => {
      active = false;
    };
  }, [user, loading, request, id, attempt]);
  async function change() {
    if (!status || busy) return;
    if (
      status !== 'none' &&
      !(await confirm({
        message: status === 'member' ? 'Leave this group?' : 'Cancel your join request?',
        confirmLabel: status === 'member' ? 'Leave group' : 'Cancel request',
      }))
    )
      return;
    setBusy(true);
    setError(null);
    try {
      if (status === 'none') {
        const result = await request<{ status: 'member' | 'pending' }>(
          `groups/${encodeURIComponent(id)}/join`,
          'POST',
        );
        setStatus(result.status);
        toast.success(
          result.status === 'member'
            ? 'You joined the group. Welcome!'
            : 'Your request to join was sent.',
        );
        if (result.status === 'member') window.dispatchEvent(new Event('group-membership-changed'));
      } else {
        await request(`groups/${encodeURIComponent(id)}/join`, 'DELETE');
        toast.success(status === 'member' ? 'You left the group.' : 'Your request was cancelled.');
        if (status === 'member') window.dispatchEvent(new Event('group-membership-changed'));
        setStatus('none');
      }
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not update membership.');
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <Loading>Checking membership…</Loading>;
  if (!user)
    return (
      <Link className="btn" to="/login" state={{ returnTo }}>
        {access === 'open' ? 'Sign in to join' : 'Sign in to request to join'}
      </Link>
    );
  return (
    <div>
      {error && (
        <p role="alert">
          {error}{' '}
          {!status && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setAttempt((n) => n + 1);
              }}
            >
              Try again
            </button>
          )}
        </p>
      )}
      {!status && !error && <Loading>Checking membership…</Loading>}
      {status && (
        <>
          <p>
            {status === 'member'
              ? 'You are a member.'
              : status === 'pending'
                ? 'Your request is pending.'
                : ''}
          </p>
          {status === 'member' && user.isSuperAdmin ? (
            <p>The account owner is a member of every group.</p>
          ) : status === 'none' && access === 'closed' && !isWorker(user) ? (
            <p>Only workers can request to join this group.</p>
          ) : (
            <button
              className="btn"
              type="button"
              disabled={busy}
              onClick={() => {
                void change();
              }}
            >
              {status === 'member'
                ? 'Leave group'
                : status === 'pending'
                  ? 'Cancel request'
                  : access === 'closed'
                    ? 'Request to join'
                    : 'Join group'}
            </button>
          )}
        </>
      )}
    </div>
  );
}

/** Ask to join a department (the leader approves), see a pending request, or cancel it. */
export function DepartmentMembership({ id, returnTo }: { id: string; returnTo: string }) {
  const { user, loading, request } = useAuth();
  const confirm = useConfirmation();
  const [status, setStatus] = useState<'member' | 'pending' | 'none' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!user || loading) return;
    let active = true;
    Promise.all([
      request<{ id: string }[]>('departments/mine'),
      request<{ department: { id: string } }[]>('departments/my-requests'),
    ])
      .then(([departments, requests]) => {
        if (active) {
          setStatus(
            departments.some((item) => item.id === id)
              ? 'member'
              : requests.some((item) => item.department.id === id)
                ? 'pending'
                : 'none',
          );
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Could not load membership.');
      });
    return () => {
      active = false;
    };
  }, [user, loading, request, id, attempt]);
  async function change() {
    if (!status || status === 'member' || busy) return;
    if (
      status === 'pending' &&
      !(await confirm({
        message: 'Cancel your request to join?',
        confirmLabel: 'Cancel request',
      }))
    )
      return;
    setBusy(true);
    setError(null);
    try {
      if (status === 'none') {
        await request(`departments/${encodeURIComponent(id)}/join`, 'POST');
        setStatus('pending');
        toast.success('Your request was sent to the department leader.');
      } else {
        await request(`departments/${encodeURIComponent(id)}/join`, 'DELETE');
        setStatus('none');
        toast.success('Your request was cancelled.');
      }
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not update your request.');
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <Loading>Checking membership…</Loading>;
  if (!user)
    return (
      <Link className="btn" to="/login" state={{ returnTo }}>
        Sign in to ask to join
      </Link>
    );
  return (
    <div>
      {error && (
        <p role="alert">
          {error}{' '}
          {!status && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setAttempt((n) => n + 1);
              }}
            >
              Try again
            </button>
          )}
        </p>
      )}
      {!status && !error && <Loading>Checking membership…</Loading>}
      {user.isSuperAdmin ? (
        status && <p>The account owner is part of every department.</p>
      ) : (
        <>
          {status === 'member' && <p>You serve in this department.</p>}
          {status === 'pending' && <p>Your request is with the department leader.</p>}
          {status === 'none' && !isWorker(user) && (
            <p>Serve in this department? Ask to join and the leader will confirm you.</p>
          )}
          {status && status !== 'member' && (
            <button
              className="btn"
              type="button"
              disabled={busy}
              onClick={() => {
                void change();
              }}
            >
              {status === 'pending' ? 'Cancel request' : 'Ask to join'}
            </button>
          )}
        </>
      )}
    </div>
  );
}
