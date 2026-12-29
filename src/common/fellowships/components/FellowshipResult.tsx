import { Link } from 'react-router-dom';
import { ArrowRight, Clock, House, UsersRound } from 'lucide-react';
import type { Fellowship } from '../api/types';
import { meetingLabel } from '../format';
import { GroupCover } from '../../groups/components/GroupCard';
import '../../groups/pages/Groups.css';

/** Purples, blues, teals, greens and pinks that sit well with the brand. */
const HUES = [268, 250, 222, 200, 176, 150, 322, 292];

/** A shade for the fellowship's cover, the same every time, so neighbouring cards differ. */
function hueOf(id: string) {
  let hash = 0;
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return String(HUES[Math.abs(hash) % HUES.length]);
}

const modeLabels = { ONLINE: 'Online', HYBRID: 'Online and in person', IN_PERSON: 'In person' };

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
        group={{ id: fellowship.id, name: fellowship.name, image: '', hue: hueOf(fellowship.id) }}
        icon={House}
        className="group-card-image"
      />
      <div className="group-card-body">
        <div className="group-card-tags">
          {fellowship.area && <span className="group-tag">{fellowship.area}</span>}
          <span className="group-tag">{modeLabels[fellowship.meetingMode]}</span>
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
