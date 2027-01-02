import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { hasAdminScope } from '../../auth/permissions';
import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import { usePortalPath } from '../../hooks/usePortalPath';
import type { Fellowship } from '../api/types';
import { FellowshipFacts, MeetingButtons } from '../components/FellowshipMeeting';
import { CommunityHeader } from '../../community/components/CommunityHeader';
import { FellowshipMembership } from '../components/FellowshipMembership';
import { fellowshipCover, meetingLabel, MODE_LABELS } from '../format';
import { GroupCover } from '../../groups/components/GroupCard';
import { communityIcons } from '../../groups/communityIcons';
import { OpenInConnect } from '../../community/components/OpenInConnect';
import '../../groups/pages/Groups.css';
import { useFellowship } from '../queries';
import { hasPermission } from '../../teams/helpers';
import type { ComponentType } from 'react';
import { ErrorState } from '../../components/StateMessage';

/** What the portal shows under a fellowship's heading, in place of the join requests and wall. */
export type FellowshipBodyProps = {
  fellowship: Fellowship;
  canPost: boolean;
  canModerate: boolean;
  canReview: boolean;
  /** Why someone other than the leader sees join requests. */
  reviewNote: string | null;
  onChange: (change: (current: Fellowship) => Fellowship) => void;
};

/**
 * A house fellowship. Oasis Connect passes a body with its tabs (wall, hosting rota, members and
 * helpers); without one, the website's page is shown.
 */
export function FellowshipDetail({
  body: Body,
}: {
  body?: ComponentType<FellowshipBodyProps>;
} = {}) {
  const portalPath = usePortalPath();
  const inPortal = Boolean(Body);
  const { id = '' } = useParams();
  const { user, loading: authLoading } = useAuth();
  const detail = useFellowship(id, user?.id, !authLoading);
  const fellowship = detail.data;
  const loading = authLoading || detail.query.isPending || (detail.query.isFetching && !fellowship);
  const back = (
    <Link className="fellowship-back" to={portalPath('/fellowships')}>
      <ArrowLeft size={16} aria-hidden="true" /> All house fellowships
    </Link>
  );

  if (loading)
    return (
      <div className="fellowships fellowship-detail page-top">
        <Loading>Loading fellowship…</Loading>
      </div>
    );
  if (detail.error || !fellowship)
    return (
      <div className="fellowships fellowship-detail page-top">
        {back}
        <ErrorState onRetry={detail.reload}>
          {detail.error ?? 'This fellowship could not be found.'}
        </ErrorState>
      </div>
    );

  const membership = fellowship.currentUserMembershipState;
  const isLeader = Boolean(user && membership === 'LEADER');
  const canPost = Boolean(user && (membership === 'MEMBER' || membership === 'LEADER'));
  const isManager = hasAdminScope(user, 'fellowships:manage');
  const access = { permissions: fellowship.myPermissions };
  const canReview = isLeader || isManager || hasPermission(access, 'REQUESTS');
  const canModerate = isLeader || isManager || hasPermission(access, 'WALL');
  const reviewNote = isLeader
    ? null
    : isManager
      ? 'You can review these because you manage fellowships.'
      : 'You can review these because the leader asked you to help.';
  const update = (change: (current: Fellowship) => Fellowship) =>
    detail.setData((current) => (current ? change(current) : current));

  const joined = membership === 'MEMBER' || membership === 'LEADER';

  if (!Body) return <WebsiteFellowship routeId={id} fellowship={fellowship} onChange={update} />;

  return (
    <div className="fellowships fellowship-detail page-top">
      <CommunityHeader
        backTo={portalPath('/fellowships')}
        backLabel="All house fellowships"
        title={fellowship.name}
        summary={[
          fellowship.area,
          meetingLabel(fellowship),
          ...(inPortal && fellowship.memberCount !== null
            ? [`${fellowship.memberCount} ${fellowship.memberCount === 1 ? 'member' : 'members'}`]
            : []),
        ].join(' · ')}
        actions={<MeetingButtons fellowship={fellowship} inPortal={inPortal} />}
        info={<FellowshipFacts fellowship={fellowship} inPortal={inPortal} />}
      >
        {!joined && <FellowshipMembership routeId={id} fellowship={fellowship} onChange={update} />}
      </CommunityHeader>
      <Body
        fellowship={fellowship}
        canPost={canPost}
        canModerate={canModerate}
        canReview={canReview}
        reviewNote={reviewNote}
        onChange={update}
      />
    </div>
  );
}

/**
 * A fellowship on the public website, laid out like a group or department: who it's for and
 * when it meets, and a way to ask to join. Posts, members and the meeting link are in Oasis
 * Connect, which signed-in people can open from here.
 */
function WebsiteFellowship({
  routeId,
  fellowship,
  onChange,
}: {
  routeId: string;
  fellowship: Fellowship;
  onChange: (change: (current: Fellowship) => Fellowship) => void;
}) {
  const cover = fellowshipCover(fellowship);
  const leader = fellowship.leader?.displayName;
  return (
    <div style={{ '--hue': cover.hue } as React.CSSProperties}>
      <section className="group-hero">
        <div className="group-hero-copy">
          <Link to="/fellowships" className="directory-back">
            <ArrowLeft size={16} aria-hidden="true" />
            All house fellowships
          </Link>
          <h1>{fellowship.name}</h1>
          <div className="group-card-tags">
            {fellowship.area && <span className="group-tag">{fellowship.area}</span>}
            <span className="group-tag">{MODE_LABELS[fellowship.meetingMode]}</span>
          </div>
          <p className="lead">{meetingLabel(fellowship)}</p>
        </div>
        <GroupCover group={cover} icon={communityIcons.fellowships} className="group-hero-image" />
      </section>
      <section className="section split group-detail">
        <div className="group-detail-copy fellowship-website-copy">
          <h2>About</h2>
          {fellowship.description && <p>{fellowship.description}</p>}
          <h3>When and where</h3>
          <FellowshipFacts fellowship={fellowship} inPortal={false} brief />
        </div>
        <aside className="group-join-card">
          <h3>Get involved</h3>
          {leader && (
            <p className="group-leader">
              <span aria-hidden="true">{leader.trim().charAt(0).toUpperCase()}</span>
              <span>
                <small>Led by</small>
                {leader}
              </span>
            </p>
          )}
          <p>Ask to join and the fellowship leader will be in touch.</p>
          <FellowshipMembership routeId={routeId} fellowship={fellowship} onChange={onChange} />
          <OpenInConnect to={`/fellowships/${encodeURIComponent(routeId)}`} />
        </aside>
      </section>
    </div>
  );
}
