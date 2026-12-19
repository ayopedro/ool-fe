import { useState } from 'react';
import {
  CalendarDays,
  ClipboardList,
  HandHeart,
  MessageCircle,
  UserCog,
  Users,
} from 'lucide-react';
import { hasPermission } from '../../common/teams/helpers';
import { useAuth } from '../../common/auth/useAuth';
import { hasAdminScope, isWorker } from '../../common/auth/permissions';
import type { TeamTab } from './components/TeamMembers';
import type { TeamAction } from './components/TeamActions';
import { useDepartmentDetail, useGroupMembers } from '../../common/departments/queries';
import type { WallAccess, WallTarget } from '../../common/departments/wall';

/** Header details for walls whose details come from elsewhere (groups). */
export type WallInfo = {
  id: string;
  name: string;
  tagline: string;
  image: string | null;
  hue: string | null;
  leaderName: string | null;
  memberCount?: number;
  joinAccess?: string;
  allowRota?: boolean;
  isPrivate?: boolean;
};

/** A department's or group's details, what the signed-in person may do there, and the open tab. */
export function useTeam(target: WallTarget, access: WallAccess, info?: WallInfo) {
  const { user } = useAuth();
  const isGroup = target.kind === 'groups';
  const detail = useDepartmentDetail(target.ref, !isGroup);
  const members = detail?.members ?? [];
  const isIntercessors = !isGroup && (detail?.slug ?? target.ref).toLowerCase() === 'intercessors';
  const [tab, setTab] = useState<TeamTab>('wall');
  const [action, setAction] = useState<TeamAction | null>(null);
  // Leaders and team admins run it (older APIs only say canModerate). Members the leader handed
  // events or the rota to help with those; admins who manage events can add events here too.
  const canManage = access.canManage ?? access.canModerate;
  const canManageEvents =
    canManage || hasPermission(access, 'EVENTS') || hasAdminScope(user, 'events:write');
  const canManageRota =
    canManage || hasPermission(access, 'ROTA') || (access.isMember === true && isWorker(user));
  const canReviewRequests = canManage || hasPermission(access, 'REQUESTS');
  const rotaEnabled = !isGroup || Boolean(info?.allowRota);
  const activeTab = tab === 'rota' && !rotaEnabled ? 'wall' : tab;
  // Only people in the team (and its leader or admins who run it) see who else is in it.
  const canSeeMembers = access.isMember !== false || canManage;
  const [membersVersion, setMembersVersion] = useState(0);
  const groupMembers = useGroupMembers(
    isGroup && (activeTab === 'rota' || (activeTab === 'members' && canSeeMembers))
      ? target.ref
      : null,
    membersVersion,
  );
  const tabs: { key: TeamTab; label: string; icon: typeof Users }[] = [
    { key: 'wall', label: isGroup ? 'Group wall' : 'Department wall', icon: MessageCircle },
    ...(isIntercessors ? [{ key: 'prayer' as const, label: 'Prayer wall', icon: HandHeart }] : []),
    { key: 'calendar', label: 'Calendar', icon: CalendarDays },
    ...(rotaEnabled ? [{ key: 'rota' as const, label: 'Rota', icon: ClipboardList }] : []),
    ...(canSeeMembers ? [{ key: 'members' as const, label: 'Members', icon: Users }] : []),
    ...(canManage ? [{ key: 'helpers' as const, label: 'Helpers', icon: UserCog }] : []),
  ];

  return {
    target,
    access,
    info,
    detail,
    isGroup,
    noun: isGroup ? 'group' : 'department',
    members,
    memberCount: detail ? members.length : info?.memberCount,
    name: detail?.name ?? info?.name ?? (isGroup ? 'Group' : 'Department'),
    tagline: detail?.tagline ?? info?.tagline ?? '',
    leaderName: detail?.leaderName ?? info?.leaderName ?? null,
    teamId: isGroup ? target.ref : detail?.id,
    tabs,
    activeTab,
    setTab,
    action,
    setAction,
    actions: [
      ...(canManageEvents ? ['event' as const] : []),
      ...(canManageRota && rotaEnabled ? ['rota' as const] : []),
    ] as TeamAction[],
    canManage,
    canManageEvents,
    canManageRota,
    // Deleting a rota is for those who run it or were handed it, not every worker.
    canDeleteRota: canManage || hasPermission(access, 'ROTA'),
    canReviewRequests,
    canSeeMembers,
    groupMembers,
    membersChanged: () => setMembersVersion((n) => n + 1),
  };
}

export type Team = ReturnType<typeof useTeam>;
