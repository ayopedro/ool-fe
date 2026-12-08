import type { DirectoryKind } from '../../content/directory';
import { usePortalPath } from '../../hooks/usePortalPath';
import { useParams, Navigate, Link } from 'react-router-dom';
import { useContent } from '../../content/ContentContext';
import { DirectoryState } from '../components/DirectoryState';
import type { Entry } from '../../content/schema';
import { useReveal } from '../../hooks/useReveal';
import { useAuth } from '../../auth/useAuth';
import { getGroupAccess, joinMode } from '../../content/groupAccess';
import { ArrowLeft, CheckCircle2, Phone } from 'lucide-react';
import { GroupCover } from '../components/GroupCard';
import { GroupMembership, DepartmentMembership } from '../components/MembershipActions';
import { ChurchPhoneLink } from '../../settings/components/ChurchPhone';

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

export function DirectoryDetail({ kind, group: g }: { kind: DirectoryKind; group: Entry }) {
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
