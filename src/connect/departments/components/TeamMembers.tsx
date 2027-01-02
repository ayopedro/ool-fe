import { Link } from 'react-router-dom';
import { Avatar } from '../../components/Avatar';
import { EmptyState } from '../../../common/components/StateMessage';

/** Everyone in the team, for its members to see. Each name opens their profile. */
export function TeamMembers({
  members,
  leaderName,
  noun,
}: {
  members: { id: string; firstName: string; lastName: string; photoUrl?: string | null }[];
  leaderName: string | null;
  noun: string;
}) {
  const sorted = [...members].sort((a, b) =>
    `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`),
  );
  if (!sorted.length) return <EmptyState size="inline">No one is in this {noun} yet.</EmptyState>;
  return (
    <div className="team-members">
      <p className="dept-wall-note">
        {sorted.length} {sorted.length === 1 ? 'member' : 'members'}. Only people in this {noun} can
        see this list.
      </p>
      <ul className="team-members-list">
        {sorted.map((member) => {
          const name = `${member.firstName} ${member.lastName}`;
          return (
            <li key={member.id}>
              <Link to={`/portal/people/${encodeURIComponent(member.id)}`}>
                <Avatar className="dept-wall-avatar" name={name} photoUrl={member.photoUrl} />
                <span>
                  <strong>{name}</strong>
                  {leaderName && leaderName.trim().toLowerCase() === name.toLowerCase() && (
                    <small>Leader</small>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export type TeamTab =
  | 'wall'
  | 'prayer'
  | 'new-members'
  | 'questions'
  | 'calendar'
  | 'rota'
  | 'members'
  | 'requests'
  | 'helpers';
