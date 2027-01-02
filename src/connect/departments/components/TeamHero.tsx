import { Sparkles, UserRound, Users } from 'lucide-react';
import { GroupCover } from '../../../common/groups/components/GroupCard';
import { communityIcons } from '../../../common/groups/communityIcons';
import {
  GroupMembership,
  DepartmentMembership,
} from '../../../common/groups/components/MembershipActions';
import { CommunityHeader, InfoItem } from '../../../common/community/components/CommunityHeader';
import { joinMode } from '../../../common/content/groupAccess';
import type { Team } from '../useTeam';
import { TeamActions } from './TeamActions';

/**
 * The top of a department's or group's page: its name and member count, the join button for
 * people outside it, the leader's actions, and the rest of its details behind the info button.
 */
export function TeamHero({ team, backTo }: { team: Team; backTo: string }) {
  const { target, access, info, detail, isGroup, name, tagline, memberCount } = team;
  const join = joinMode(info?.joinAccess);
  const noun = isGroup ? 'Group' : 'Department';
  const description = detail?.description ?? info?.description ?? '';
  const activities = info?.activities ?? '';
  const members =
    memberCount !== undefined
      ? `${memberCount} ${memberCount === 1 ? 'member' : 'members'}`
      : 'Members only';
  return (
    <CommunityHeader
      backTo={backTo}
      backLabel={`All ${target.kind}`}
      title={name}
      summary={`${noun} · ${members}`}
      thumbnail={
        <GroupCover
          group={{
            id: detail?.id ?? info?.id ?? target.ref,
            name,
            tagline,
            image: detail?.image ?? info?.image ?? '',
            hue: detail?.hue ?? info?.hue ?? '',
          }}
          className="community-header-thumb"
          icon={communityIcons[target.kind]}
        />
      }
      actions={
        team.actions.length > 0 && (
          <TeamActions
            actions={team.actions}
            onChoose={(choice) => {
              if (choice === 'rota') team.setTab('rota');
              team.setAction(choice);
            }}
          />
        )
      }
      info={
        <>
          {tagline && <p>{tagline}</p>}
          {description && description !== tagline && <p>{description}</p>}
          <dl>
            <InfoItem icon={<UserRound size={16} />} label="Led by">
              {team.leaderName || 'Not yet assigned'}
            </InfoItem>
            {activities && (
              <InfoItem icon={<Sparkles size={16} />} label="What we do">
                {activities}
              </InfoItem>
            )}
            <InfoItem icon={<Users size={16} />} label="Members">
              {members}
              {access.isMember ? ', including you' : ''}
            </InfoItem>
          </dl>
        </>
      }
    >
      {access.isMember === false &&
        !info?.isPrivate &&
        (isGroup
          ? join !== 'none' && (
              <div className="dept-wall-join">
                <GroupMembership
                  id={target.ref}
                  access={join === 'open' ? 'open' : 'closed'}
                  returnTo={`/portal/groups/${encodeURIComponent(info?.id ?? target.ref)}`}
                />
              </div>
            )
          : detail && (
              <div className="dept-wall-join">
                <DepartmentMembership
                  id={detail.id}
                  returnTo={`/portal/departments/${encodeURIComponent(detail.slug)}`}
                />
              </div>
            ))}
    </CommunityHeader>
  );
}
