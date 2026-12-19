import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { hasAdminScope } from '../../../common/auth/permissions';
import { useAuth } from '../../../common/auth/useAuth';
import { listFellowshipMembers } from '../../../common/fellowships/api/fellowships';
import type { Fellowship } from '../../../common/fellowships/api/types';
import { hasPermission } from '../../../common/teams/helpers';
import { TeamHelpersPanel } from '../../../common/teams/components/TeamHelpersPanel';
import { DepartmentRoster } from '../../departments/components/DepartmentRoster';

/**
 * What the members of a house fellowship see in the portal: its hosting rota, planned by the
 * leader or whoever they hand it to, and for the leader, who helps them run it.
 */
export function FellowshipTools({ fellowship }: { fellowship: Fellowship }) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const membership = fellowship.currentUserMembershipState;
  const isLeader = membership === 'LEADER';
  const isManager = hasAdminScope(user, 'fellowships:manage');
  const canManage = isLeader || isManager;
  const canPlan = canManage || hasPermission({ permissions: fellowship.myPermissions }, 'ROTA');
  const canSee = canManage || membership === 'MEMBER';
  // Only those who plan the rota pick hosts from the member list.
  const members = useQuery({
    queryKey: ['fellowships', fellowship.id, 'members'],
    enabled: canPlan,
    queryFn: () => listFellowshipMembers(fellowship.id),
  });
  if (!canSee) return null;

  return (
    <>
      <DepartmentRoster
        team={{ kind: 'fellowships', id: fellowship.id }}
        members={members.data ?? []}
        canManage={canPlan}
        canDelete={canPlan}
        editing={editing}
        onEditingChange={setEditing}
      />
      {canManage && (
        <TeamHelpersPanel kind="fellowships" teamId={fellowship.id} noun="house fellowship" />
      )}
    </>
  );
}
