import { Loading } from '../../components/Loading';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { GroupDetail } from '../../groups/pages/GroupDetail';
import './DepartmentWall.css';
import { CommunityWall } from '../components/CommunityWall';
import { useDepartmentWallAccess } from '../queries';

/** Portal department page: the private wall for members, or the public description for everyone else. */
export function DepartmentPage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const access = useDepartmentWallAccess(slug, user?.id);

  if (access.isPending) return <Loading>Loading the department…</Loading>;
  if (!access.data?.canView) return <GroupDetail kind="departments" />;
  return (
    <CommunityWall key={slug} target={{ kind: 'departments', ref: slug }} access={access.data} />
  );
}
