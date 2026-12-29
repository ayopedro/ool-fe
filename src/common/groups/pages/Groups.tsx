import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../content/ContentContext';
import { useReveal } from '../../hooks/useReveal';
import { usePortalPath } from '../../hooks/usePortalPath';
import { GroupCard } from '../components/GroupCard';
import { ExploreHeading, YourMemberships } from '../../community/components/YourMemberships';
import { useMyMemberships } from '../../community/memberships';
import { Clock, HandHelping, House, Users } from 'lucide-react';
import type { DirectoryKind } from '../../content/directory';
import '../../site/pages/ChurchPages.css';
import './Groups.css';
import { accessFilters } from '../accessFilters';
import { DirectoryState } from '../components/DirectoryState';
import { DirectoryCrosslinks } from '../components/DirectoryCrosslinks';
import { type AccessFilter, DirectoryToolbar } from '../components/DirectoryToolbar';
import { EmptyState } from '../../components/StateMessage';

export function Groups({ kind = 'groups' }: { kind?: DirectoryKind }) {
  const portalPath = usePortalPath();
  const ref = useReveal<HTMLDivElement>();
  const { content, directoryStatus } = useContent();
  const [query, setQuery] = useState('');
  const [access, setAccess] = useState<AccessFilter>('all');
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
      <header className="church-page-hero directory-hero">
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
              <DirectoryToolbar
                kind={kind}
                query={query}
                onQuery={setQuery}
                filters={availableFilters}
                access={access}
                onAccess={setAccess}
                count={visible.length}
              />
            )}
            {visible.length > 0 && (
              <div
                className="group-grid"
                {...(isPublicSite ? { 'data-stack': '' } : { 'data-stagger': '' })}
                key={`${term}|${access}`}
              >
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
                              <Clock size={16} aria-hidden="true" />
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
              <EmptyState title={<>No {kind} are listed yet</>}>
                Please check back soon or contact the church to find out more.
              </EmptyState>
            )}
            {items.length > 0 &&
              visible.length === 0 &&
              (term || access !== 'all' ? (
                <EmptyState
                  title={<>No {kind} match your search</>}
                  action={
                    <>
                      <button
                        className="btn btn-small btn-ghost"
                        type="button"
                        onClick={() => {
                          setQuery('');
                          setAccess('all');
                        }}
                      >
                        Clear filters
                      </button>
                    </>
                  }
                />
              ) : (
                <EmptyState title={<>You&rsquo;re part of every {noun} already</>}>
                  Thank you for being so involved.
                </EmptyState>
              ))}
          </>
        )}
        <DirectoryCrosslinks
          departments={departments}
          isPublicSite={isPublicSite}
          portalPath={portalPath}
        />
      </section>
    </div>
  );
}
