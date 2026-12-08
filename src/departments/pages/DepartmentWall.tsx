import { Loading } from '../../components/Loading';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { GroupDetail } from '../../groups/pages/GroupDetail';
import { getWallAccess } from '../wall';
import './DepartmentWall.css';
import { useQuery } from '@tanstack/react-query';
import { CommunityWall } from '../components/CommunityWall';

/** Portal department page: the private wall for members, or the public description for everyone else. */
export function DepartmentPage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const access = useQuery({
    queryKey: ['wall-access', 'departments', slug, user?.id],
    enabled: Boolean(user),
    // No access (or no answer) shows the public description instead.
    queryFn: () => getWallAccess({ kind: 'departments', ref: slug }).catch(() => null),
  });

  if (access.isPending) return <Loading>Loading the department…</Loading>;
  if (!access.data?.canView) return <GroupDetail kind="departments" />;
  return (
    <CommunityWall key={slug} target={{ kind: 'departments', ref: slug }} access={access.data} />
  );
}
