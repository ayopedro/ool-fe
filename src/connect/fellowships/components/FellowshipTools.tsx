import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Lock, MessageCircle, UserCog, UserPlus, Users } from 'lucide-react';
import { hasAdminScope } from '../../../common/auth/permissions';
import { useMembershipRequests } from '../../../common/fellowships/queries';
import { useAuth } from '../../../common/auth/useAuth';
import { Loading } from '../../../common/components/Loading';
import { listFellowshipMembers } from '../../../common/fellowships/api/fellowships';
import { FellowshipWall } from '../../../common/fellowships/components/FellowshipWall';
import { WallPostReactions } from '../../feed/components/WallPostReactions';
import { MembershipRequests } from '../../../common/fellowships/components/MembershipRequests';
import { leaderName } from '../../../common/fellowships/format';
import type { FellowshipBodyProps } from '../../../common/fellowships/pages/FellowshipDetail';
import { hasPermission } from '../../../common/teams/helpers';
import { TeamHelpersPanel } from '../../../common/teams/components/TeamHelpersPanel';
import { DepartmentRoster } from '../../departments/components/DepartmentRoster';
import { TeamMembers } from '../../departments/components/TeamMembers';
import { EmptyState } from '../../../common/components/StateMessage';
import '../../departments/pages/DepartmentWall.css';

type Tab = 'wall' | 'rota' | 'members' | 'requests' | 'helpers';

/**
 * A house fellowship in the portal, in tabs like a department's: its wall, hosting rota and
 * members for its members, leader and fellowship admins; join requests for the leader and those
 * helping; and helpers for the leader. Anyone else sees none of it, only how to ask to join.
 */
export function FellowshipTools({
  fellowship,
  canPost,
  canModerate,
  canReview,
  reviewNote,
  onChange,
}: FellowshipBodyProps) {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => (params.get('tab') as Tab | null) ?? 'wall');
  const [editing, setEditing] = useState(false);
  const membership = fellowship.currentUserMembershipState;
  const isLeader = membership === 'LEADER';
  const isManager = hasAdminScope(user, 'fellowships:manage');
  const canManage = isLeader || isManager;
  const canPlan = canManage || hasPermission({ permissions: fellowship.myPermissions }, 'ROTA');
  const canSee = canManage || membership === 'MEMBER';
  const members = useQuery({
    queryKey: ['fellowships', fellowship.id, 'members'],
    enabled: canSee,
    queryFn: () => listFellowshipMembers(fellowship.id),
  });
  // A dot on Join requests while anyone waits.
  const waiting = useMembershipRequests(fellowship.id, canReview).data?.length ?? 0;
  const tabs: { key: Tab; label: string; icon: typeof Users; dot?: number }[] = [
    { key: 'wall', label: 'Fellowship wall', icon: MessageCircle },
    { key: 'rota', label: 'Hosting rota', icon: ClipboardList },
    { key: 'members', label: 'Members', icon: Users },
    ...(canReview
      ? [{ key: 'requests' as const, label: 'Join requests', icon: UserPlus, dot: waiting }]
      : []),
    ...(canManage ? [{ key: 'helpers' as const, label: 'Helpers', icon: UserCog }] : []),
  ];
  // A link can open a tab the viewer doesn't have (say, a request they already answered).
  const active = tabs.some((item) => item.key === tab) ? tab : 'wall';
  if (!canSee)
    return (
      <EmptyState title="For members of this fellowship" icon={Lock}>
        Its wall, hosting rota and members are open to people in the fellowship. Ask to join and the
        leader will let you in.
      </EmptyState>
    );
  const wall = (
    <FellowshipWall
      fellowshipId={fellowship.id}
      canPost={canPost}
      canModerate={canModerate}
      // Members react, as they can on the feed; reacting needs membership.
      reactions={
        canPost ? (post) => <WallPostReactions type="FELLOWSHIP_POST" post={post} /> : undefined
      }
    />
  );

  return (
    <div className="fellowship-tabs">
      <div className="dept-wall-tabs" role="tablist" aria-label={fellowship.name}>
        {tabs.map(({ key, label, icon: Icon, dot }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`fellowship-tab-${key}`}
            aria-controls="fellowship-panel"
            aria-label={dot ? `${label}, ${dot} waiting` : label}
            title={label}
            aria-selected={active === key}
            onClick={() => {
              setTab(key);
              if (key !== 'rota') setEditing(false);
            }}
          >
            <Icon size={16} aria-hidden="true" />
            <span className="dept-wall-tab-label">{label}</span>
            {Boolean(dot) && <span className="dept-wall-tab-dot" aria-hidden="true" />}
          </button>
        ))}
      </div>
      <section
        className="dept-wall-panel"
        id="fellowship-panel"
        role="tabpanel"
        aria-labelledby={`fellowship-tab-${active}`}
      >
        {active === 'rota' ? (
          <DepartmentRoster
            team={{ kind: 'fellowships', id: fellowship.id }}
            members={members.data ?? []}
            canManage={canPlan}
            canDelete={canPlan}
            editing={editing}
            onEditingChange={setEditing}
          />
        ) : active === 'members' ? (
          members.error ? (
            <p className="fellowship-error" role="alert">
              The members could not be loaded.
            </p>
          ) : !members.data ? (
            <Loading>Loading members…</Loading>
          ) : (
            <TeamMembers
              members={members.data}
              leaderName={(() => {
                const leader = members.data.find((member) => member.isLeader);
                return leader ? `${leader.firstName} ${leader.lastName}` : leaderName(fellowship);
              })()}
              noun="house fellowship"
            />
          )
        ) : active === 'requests' ? (
          <MembershipRequests
            fellowshipId={fellowship.id}
            note={reviewNote}
            onChange={onChange}
            showEmpty
          />
        ) : active === 'helpers' ? (
          <TeamHelpersPanel kind="fellowships" teamId={fellowship.id} noun="house fellowship" />
        ) : (
          wall
        )}
      </section>
    </div>
  );
}
