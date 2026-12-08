import { useParams } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { getGroup } from '../api/groups';
import { getWallAccess } from '../../departments/wall';
import { useEffect } from 'react';
import { groupMembershipChanged } from '../membershipEvents';
import { GroupDetail } from './GroupDetail';
import { Loading } from '../../components/Loading';
import { CommunityWall } from '../../departments/components/CommunityWall';

/** Portal group page: the group wall for members, otherwise the group's details with join or request to join. */
export function GroupPage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const page = useQuery({
    queryKey: ['groups', slug, 'page', user?.id],
    enabled: Boolean(user && slug),
    queryFn: async () => {
      try {
        const group = await getGroup(slug);
        return { group, access: await getWallAccess({ kind: 'groups', ref: group.id }) };
      } catch {
        return { group: null, access: null };
      }
    },
  });

  useEffect(() => {
    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: ['groups', slug, 'page'] });
    };
    window.addEventListener(groupMembershipChanged, refresh);
    return () => window.removeEventListener(groupMembershipChanged, refresh);
  }, [queryClient, slug]);

  if (!user) return <GroupDetail />;
  const state = page.data;
  if (!state) return <Loading>Loading the group…</Loading>;
  if (!state.group || !state.access?.canView) return <GroupDetail />;
  const group = state.group;
  return (
    <CommunityWall
      key={group.id}
      target={{ kind: 'groups', ref: group.id }}
      access={state.access}
      info={{
        id: group.slug ?? group.id,
        name: group.name,
        tagline: group.tagline,
        image: group.image,
        hue: group.hue,
        leaderName: group.leader,
        joinAccess: group.access,
        allowRota: group.allowRota,
        isPrivate: group.isPrivate,
      }}
    />
  );
}
