import { ArrowLeft, MapPin, UsersRound } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { hasAdminScope } from '../../auth/permissions';
import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import { usePortalPath } from '../../hooks/usePortalPath';
import type { Fellowship } from '../api/types';
import { FellowshipMeeting } from '../components/FellowshipMeeting';
import { FellowshipMembership } from '../components/FellowshipMembership';
import { FellowshipWall } from '../components/FellowshipWall';
import { MembershipRequests } from '../components/MembershipRequests';
import { leaderName } from '../format';
import { useFellowship } from '../queries';
import { hasPermission } from '../../teams/helpers';
import type { ComponentType } from 'react';

/** A house fellowship. The portal passes its members' tools (the hosting rota and helpers). */
export function FellowshipDetail({
  tools: Tools,
}: {
  tools?: ComponentType<{ fellowship: Fellowship }>;
} = {}) {
  const portalPath = usePortalPath();
  const { id = '' } = useParams();
  const { user, loading: authLoading } = useAuth();
  const detail = useFellowship(id, user?.id, !authLoading);
  const fellowship = detail.data;
  const loading = authLoading || detail.query.isPending || (detail.query.isFetching && !fellowship);
  const back = (
    <Link className="fellowship-back" to={portalPath('/fellowships')}>
      <ArrowLeft size={17} aria-hidden="true" /> All house fellowships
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
        <div className="fellowship-message fellowship-message-error" role="alert">
          <p>{detail.error ?? 'This fellowship could not be found.'}</p>
          <button className="btn btn-small" type="button" onClick={detail.reload}>
            Try again
          </button>
        </div>
      </div>
    );

  const membership = fellowship.currentUserMembershipState;
  const isLeader = Boolean(user && membership === 'LEADER');
  const canPost = Boolean(user && (membership === 'MEMBER' || membership === 'LEADER'));
  const isManager = hasAdminScope(user, 'fellowships:manage');
  const access = { permissions: fellowship.myPermissions };
  const canReview = isLeader || isManager || hasPermission(access, 'REQUESTS');
  const canModerate = isLeader || isManager || hasPermission(access, 'WALL');
  const update = (change: (current: Fellowship) => Fellowship) =>
    detail.setData((current) => (current ? change(current) : current));

  return (
    <div className="fellowships fellowship-detail page-top">
      {back}
      <header className="fellowship-detail-heading">
        <div>
          <p className="fellowship-area">
            <MapPin size={16} aria-hidden="true" />
            {fellowship.area}
          </p>
          <h1>{fellowship.name}</h1>
          <p className="fellowship-detail-description">{fellowship.description}</p>
        </div>
        <div className="fellowship-leader-block">
          <span className="fellowship-leader-icon">
            <UsersRound size={20} aria-hidden="true" />
          </span>
          <span>
            <small>Led by</small>
            <strong>{leaderName(fellowship)}</strong>
          </span>
        </div>
      </header>
      <FellowshipMeeting fellowship={fellowship} />
      <FellowshipMembership routeId={id} fellowship={fellowship} onChange={update} />
      <p className="fellowship-manual-link">
        <Link className="link" to="/fellowship-manual">
          Read the shared fellowship manual
        </Link>
      </p>
      {canReview && (
        <MembershipRequests
          fellowshipId={fellowship.id}
          note={
            isLeader
              ? null
              : isManager
                ? 'You can review these because you manage fellowships.'
                : 'You can review these because the leader asked you to help.'
          }
          onChange={update}
        />
      )}
      {Tools && <Tools fellowship={fellowship} />}
      <FellowshipWall fellowshipId={fellowship.id} canPost={canPost} canModerate={canModerate} />
    </div>
  );
}
