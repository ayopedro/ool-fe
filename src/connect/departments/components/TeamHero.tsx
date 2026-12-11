import { Users } from 'lucide-react';
import { GroupCover } from '../../../common/groups/components/GroupCard';
import {
  GroupMembership,
  DepartmentMembership,
} from '../../../common/groups/components/MembershipActions';
import { joinMode } from '../../../common/content/groupAccess';
import { initials } from '../wallFormat';
import type { Team } from '../useTeam';
import { TeamActions } from './TeamActions';

/** Cover, name, members and the join button at the top of a team's page. */
export function TeamHero({ team }: { team: Team }) {
  const { target, access, info, detail, isGroup, name, tagline, members, memberCount } = team;
  const join = joinMode(info?.joinAccess);
  return (
    <header className="dept-wall-hero">
      <GroupCover
        group={{
          id: detail?.id ?? info?.id ?? target.ref,
          name,
          tagline,
          image: detail?.image ?? info?.image ?? '',
          hue: detail?.hue ?? info?.hue ?? '',
        }}
        className="dept-wall-cover"
      />
      <div className="dept-wall-intro">
        <p className="dept-wall-eyebrow">{isGroup ? 'Group' : 'Department'}</p>
        <h1>{name}</h1>
        {tagline && <p>{tagline}</p>}
        <div className="dept-wall-people">
          {members.length > 0 && (
            <span className="dept-wall-avatars" aria-hidden="true">
              {members.slice(0, 5).map((member) => (
                <span key={member.id}>{initials(`${member.firstName} ${member.lastName}`)}</span>
              ))}
            </span>
          )}
          <span>
            <Users size={15} aria-hidden="true" />
            {memberCount !== undefined
              ? `${memberCount} ${memberCount === 1 ? 'member' : 'members'}`
              : 'Members only'}
            {team.leaderName ? ` · Led by ${team.leaderName}` : ''}
          </span>
        </div>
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
      </div>
      {team.actions.length > 0 && (
        <TeamActions
          actions={team.actions}
          onChoose={(choice) => {
            if (choice === 'rota') team.setTab('rota');
            team.setAction(choice);
          }}
        />
      )}
    </header>
  );
}
