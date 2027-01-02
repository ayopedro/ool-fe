import type { WallAccess, WallTarget } from '../../../common/departments/wall';
import { useTeam, type WallInfo } from '../useTeam';
import { useWallPosts } from '../useWallPosts';
import { Loading } from '../../../common/components/Loading';
import { PrayerWall } from '../../prayer/pages/PrayerWall';
import { NewMembersBoard } from '../../../admin/newcomers/components/NewMembersBoard';
import { QuestionBank } from '../../../common/questions/pages/QuestionBank';
import { ChurchCalendar } from '../../../common/calendar/components/ChurchCalendar';
import { TeamMembers } from './TeamMembers';
import { DepartmentEvents } from './DepartmentEvents';
import { DepartmentRoster } from './DepartmentRoster';
import { TeamHero } from './TeamHero';
import { TeamTabs } from './TeamTabs';
import { TeamPanel } from './TeamPanel';
import { TeamWallFeed } from './TeamWallFeed';
import { DepartmentRequests } from '../../../common/departments/components/DepartmentRequests';
import { TeamHelpersPanel } from '../../../common/teams/components/TeamHelpersPanel';

type Props = { target: WallTarget; access: WallAccess; info?: WallInfo; backTo?: string };

/**
 * The private wall of a department or group. The Intercessors department also gets its prayer
 * wall as a tab, the Follow-Up department the new members to follow up, and the Sunday school the
 * questions people send it.
 */
export function CommunityWall({ target, access, info, backTo }: Props) {
  const team = useTeam(target, access, info);
  const posts = useWallPosts(target);
  const { isGroup, teamId, activeTab, action, setAction, groupMembers } = team;
  const teamMembers = isGroup ? groupMembers : team.members;

  return (
    <div className="dept-wall">
      <TeamHero team={team} backTo={backTo ?? `/portal/${target.kind}`} />

      {teamId && (
        <DepartmentEvents
          kind={target.kind}
          id={teamId}
          canManage={team.canManageEvents}
          adding={action === 'event'}
          onAddingChange={(open) => setAction(open ? 'event' : null)}
        />
      )}

      <TeamTabs team={team} />

      {activeTab === 'prayer' ? (
        <TeamPanel tab="prayer" className="dept-wall-feed">
          <PrayerWall embedded />
        </TeamPanel>
      ) : activeTab === 'new-members' ? (
        <TeamPanel tab="new-members">
          <NewMembersBoard />
        </TeamPanel>
      ) : activeTab === 'questions' ? (
        <TeamPanel tab="questions">
          <QuestionBank variant="embedded" only="SUNDAY_SCHOOL" />
        </TeamPanel>
      ) : activeTab === 'calendar' ? (
        <TeamPanel tab="calendar">
          {teamId ? (
            <ChurchCalendar
              variant="portal"
              team={{ kind: isGroup ? 'group' : 'department', id: teamId }}
            />
          ) : (
            <Loading>Loading the calendar…</Loading>
          )}
        </TeamPanel>
      ) : activeTab === 'members' && team.canSeeMembers ? (
        <TeamPanel tab="members">
          {!teamMembers ? (
            <Loading>Loading members…</Loading>
          ) : (
            <TeamMembers members={teamMembers} leaderName={team.leaderName} noun={team.noun} />
          )}
        </TeamPanel>
      ) : activeTab === 'requests' ? (
        <TeamPanel tab="requests">
          {team.requestsTeamId ? (
            <DepartmentRequests
              kind={isGroup ? 'groups' : 'departments'}
              departmentId={team.requestsTeamId}
              onResolved={team.membersChanged}
              alwaysShow
            />
          ) : (
            <Loading>Loading requests…</Loading>
          )}
        </TeamPanel>
      ) : activeTab === 'helpers' && team.canChooseHelpers ? (
        <TeamPanel tab="helpers">
          {teamId ? (
            <TeamHelpersPanel kind={target.kind} teamId={teamId} noun={team.noun} />
          ) : (
            <Loading>Loading helpers…</Loading>
          )}
        </TeamPanel>
      ) : activeTab === 'rota' ? (
        <TeamPanel tab="rota">
          {!teamId || !teamMembers ? (
            <Loading>Loading the rota…</Loading>
          ) : (
            <DepartmentRoster
              team={{ kind: target.kind, id: teamId }}
              members={teamMembers}
              canManage={team.canManageRota}
              canDelete={team.canDeleteRota}
              editing={action === 'rota'}
              onEditingChange={(open) => setAction(open ? 'rota' : null)}
            />
          )}
        </TeamPanel>
      ) : (
        <TeamWallFeed team={team} posts={posts} />
      )}
    </div>
  );
}
