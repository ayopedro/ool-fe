import { Link } from 'react-router-dom';
import { ArrowRight, Clock, UsersRound } from 'lucide-react';
import type { Fellowship } from '../api/types';
import { fellowshipCover, meetingLabel, MODE_LABELS } from '../format';
import { GroupCover } from '../../groups/components/GroupCard';
import { communityIcons } from '../../groups/communityIcons';
import '../../groups/pages/Groups.css';

/**
 * A house fellowship in the directory, as a card like the groups' and
 * departments'. How many belong shows only in Oasis Connect.
 */
export function FellowshipResult({
  fellowship,
  href,
  inPortal = false,
}: {
  fellowship: Fellowship;
  href: string;
  inPortal?: boolean;
}) {
  return (
    <Link to={href} className="group-card fellowship-card">
      <GroupCover
        group={fellowshipCover(fellowship)}
        icon={communityIcons.fellowships}
        className="group-card-image"
      />
      <div className="group-card-body">
        <div className="group-card-tags">
          {fellowship.area && <span className="group-tag">{fellowship.area}</span>}
          <span className="group-tag">{MODE_LABELS[fellowship.meetingMode]}</span>
        </div>
        <h3>{fellowship.name}</h3>
        {fellowship.description && <p>{fellowship.description}</p>}
        <p className="fellowship-card-meta">
          <Clock size={16} aria-hidden="true" />
          {meetingLabel(fellowship)}
        </p>
        {inPortal && fellowship.memberCount !== null && (
          <p className="fellowship-card-meta">
            <UsersRound size={16} aria-hidden="true" />
            {fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}
          </p>
        )}
        <span className="group-card-view">
          View fellowship
          <ArrowRight size={16} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
