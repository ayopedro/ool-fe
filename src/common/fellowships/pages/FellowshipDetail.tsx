import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { hasAdminScope } from '../../auth/permissions';
import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import { useInPortal, usePortalPath } from '../../hooks/usePortalPath';
import type { Fellowship } from '../api/types';
import { FellowshipFacts, MeetingButtons } from '../components/FellowshipMeeting';
import { CommunityHeader } from '../../community/components/CommunityHeader';
import { FellowshipMembership } from '../components/FellowshipMembership';
import { meetingLabel } from '../format';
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
 * helpers). The website shows only who it's for and when it meets, and points members to Oasis
 * Connect for posts, the meeting link and who belongs.
 */
export function FellowshipDetail({
  body: Body,
}: {
  body?: ComponentType<FellowshipBodyProps>;
} = {}) {
  const portalPath = usePortalPath();
  const inPortal = useInPortal();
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
      {Body ? (
        <Body
          fellowship={fellowship}
          canPost={canPost}
          canModerate={canModerate}
          canReview={canReview}
          reviewNote={reviewNote}
          onChange={update}
        />
      ) : (
        <section className="fellowship-connect-note">
          <p>Members share news, prayer points and the meeting link in Oasis Connect.</p>
          <Link className="btn btn-small" to={`/portal/fellowships/${encodeURIComponent(id)}`}>
            Open in Oasis Connect
          </Link>
        </section>
      )}
    </div>
  );
}
