import { useState } from 'react';
import {
  CalendarDays,
  ClipboardList,
  HandHeart,
  MessageCircle,
  MessageCircleQuestion,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { hasPermission } from '../../common/teams/helpers';
import { useAuth } from '../../common/auth/useAuth';
import { hasAdminScope, isWorker } from '../../common/auth/permissions';
import type { TeamTab } from './components/TeamMembers';
import type { TeamAction } from './components/TeamActions';
import {
  useDepartmentDetail,
  useGroupMembers,
  useJoinRequests,
} from '../../common/departments/queries';
import { joinMode } from '../../common/content/groupAccess';
import type { WallAccess, WallTarget } from '../../common/departments/wall';
import { FOLLOW_UP_DEPARTMENT_SLUG } from '../../common/newcomers/api/newcomers';
import { useNewcomerAccess } from '../../admin/newcomers/queries';
import { useQuestionAccess } from '../../common/questions/queries';

/** Tabs a link can open with `?tab=`. */
const LINKABLE_TABS: TeamTab[] = ['new-members', 'questions', 'rota', 'requests'];

/** Header details for walls whose details come from elsewhere (groups). */
export type WallInfo = {
  id: string;
  name: string;
  tagline: string;
  description?: string;
  activities?: string;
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
  const slug = (detail?.slug ?? target.ref).toLowerCase();
  const isIntercessors = !isGroup && slug === 'intercessors';
  // New members go to the Follow-Up department, as prayer requests go to the Intercessors.
  const isFollowUp = !isGroup && slug === FOLLOW_UP_DEPARTMENT_SLUG;
  const followUp = useNewcomerAccess(isFollowUp ? user?.id : undefined).data;
  const canFollowUp = isFollowUp && followUp?.canView === true;
  // Questions for the Sunday school show on its wall, for everyone in the department.
  const questionAccess = useQuestionAccess(isGroup ? undefined : user?.id).data;
  const school = questionAccess?.sundaySchool;
  const canAnswer =
    !isGroup &&
    Boolean(school) &&
    (school?.id === detail?.id || school?.slug.toLowerCase() === slug);
  // A link can open a tab, e.g. a "new member to follow up" notification.
  const [params] = useSearchParams();
  const [tab, setTab] = useState<TeamTab>(() => {
    const linked = params.get('tab') as TeamTab | null;
    return linked && LINKABLE_TABS.includes(linked) ? linked : 'wall';
  });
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
  // Join requests get their own tab where joining needs approval, with a dot while anyone waits.
  const requestsTeamId = (isGroup ? target.ref : detail?.id) ?? '';
  const hasRequestsTab =
    canReviewRequests && (!isGroup || joinMode(info?.joinAccess) === 'request');
  const waiting =
    useJoinRequests(isGroup ? 'groups' : 'departments', requestsTeamId, hasRequestsTab).data
      ?.length ?? 0;
  const activeTab =
    (tab === 'rota' && !rotaEnabled) ||
    (tab === 'requests' && !hasRequestsTab) ||
    (tab === 'new-members' && !canFollowUp) ||
    (tab === 'questions' && !canAnswer)
      ? 'wall'
      : tab;
  // Only people in the team (and its leader or admins who run it) see who else is in it.
  const canSeeMembers = access.isMember !== false || canManage;
  // A department's helpers are its leader's to choose; groups keep leaders and group admins.
  const canChooseHelpers = isGroup ? canManage : access.isLeader === true;
  const [membersVersion, setMembersVersion] = useState(0);
  const groupMembers = useGroupMembers(
    isGroup && (activeTab === 'rota' || (activeTab === 'members' && canSeeMembers))
      ? target.ref
      : null,
    membersVersion,
  );
  const tabs: { key: TeamTab; label: string; icon: typeof Users; dot?: number }[] = [
    { key: 'wall', label: isGroup ? 'Group wall' : 'Department wall', icon: MessageCircle },
    ...(isIntercessors ? [{ key: 'prayer' as const, label: 'Prayer wall', icon: HandHeart }] : []),
    ...(canFollowUp ? [{ key: 'new-members' as const, label: 'New members', icon: UserPlus }] : []),
    ...(canAnswer
      ? [{ key: 'questions' as const, label: 'Questions', icon: MessageCircleQuestion }]
      : []),
    { key: 'calendar', label: 'Calendar', icon: CalendarDays },
    ...(rotaEnabled ? [{ key: 'rota' as const, label: 'Rota', icon: ClipboardList }] : []),
    ...(canSeeMembers ? [{ key: 'members' as const, label: 'Members', icon: Users }] : []),
    ...(hasRequestsTab
      ? [{ key: 'requests' as const, label: 'Join requests', icon: UserPlus, dot: waiting }]
      : []),
    ...(canChooseHelpers ? [{ key: 'helpers' as const, label: 'Helpers', icon: UserCog }] : []),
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
    requestsTeamId,
    canSeeMembers,
    canChooseHelpers,
    groupMembers,
    membersChanged: () => setMembersVersion((n) => n + 1),
  };
}

export type Team = ReturnType<typeof useTeam>;
