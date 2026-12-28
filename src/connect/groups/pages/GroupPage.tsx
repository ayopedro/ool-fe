import { useParams } from 'react-router-dom';
import { useAuth } from '../../../common/auth/useAuth';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { groupMembershipChanged } from '../membershipEvents';
import { GroupDetail } from '../../../common/groups/pages/GroupDetail';
import { Loading } from '../../../common/components/Loading';
import { CommunityWall } from '../../departments/components/CommunityWall';
import { useGroupPage } from '../../../common/groups/queries';

/** Portal group page: the group wall for members, otherwise the group's details with join or request to join. */
export function GroupPage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const page = useGroupPage(slug, user?.id);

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
        description: group.description,
        activities: group.activities,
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
