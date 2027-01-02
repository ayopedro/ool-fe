import { Loading } from '../../../common/components/Loading';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { hasAdminScope } from '../../../common/auth/permissions';
import { useAuth } from '../../../common/auth/useAuth';
import { GroupDetail } from '../../../common/groups/pages/GroupDetail';
import './DepartmentWall.css';
import { CommunityWall } from '../components/CommunityWall';
import { useDepartmentWallAccess } from '../../../common/departments/queries';

/** Portal department page: the private wall for members, or the public description for everyone else. */
export function DepartmentPage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const access = useDepartmentWallAccess(slug, user?.id);
  // From a join request notification: the leader sees the requests on the wall; an admin who
  // approves requests but isn't in the department goes to them in the admin.
  const [params] = useSearchParams();
  const forRequests = params.get('tab') === 'requests';

  if (access.isPending) return <Loading>Loading the department…</Loading>;
  if (!access.data?.canView && forRequests && hasAdminScope(user, 'departments:manage-members'))
    return <Navigate to={`/admin/departments?members=${encodeURIComponent(slug)}`} replace />;
  if (!access.data?.canView) return <GroupDetail kind="departments" />;
  return (
    <CommunityWall key={slug} target={{ kind: 'departments', ref: slug }} access={access.data} />
  );
}
