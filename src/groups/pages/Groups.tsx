import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../content/ContentContext';
import { useReveal } from '../../hooks/useReveal';
import { usePortalPath } from '../../hooks/usePortalPath';
import { GroupCard } from '../components/GroupCard';
import { ExploreHeading, YourMemberships } from '../../community/components/YourMemberships';
import { useMyMemberships } from '../../community/memberships';
import { ArrowRight, Clock, HandHelping, House, Search, Users } from 'lucide-react';
import type { DirectoryKind } from '../../content/directory';
import '../../site/pages/ChurchPages.css';
import './Groups.css';
import { accessFilters } from '../accessFilters';
import { DirectoryState } from '../components/DirectoryState';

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
