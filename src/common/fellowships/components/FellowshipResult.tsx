import { Link } from 'react-router-dom';
import { Clock, MapPin, MonitorPlay, UsersRound } from 'lucide-react';
import type { Fellowship } from '../api/types';
import { leaderName, meetingLabel } from '../format';

export function FellowshipResult({ fellowship, href }: { fellowship: Fellowship; href: string }) {
  return (
    <article className="fellowship-result">
      <div className="fellowship-result-main">
        <p className="fellowship-area">
          <MapPin size={16} aria-hidden="true" />
          {fellowship.area}
        </p>
        <h2>
          <Link to={href}>{fellowship.name}</Link>
        </h2>
        <p>{fellowship.description}</p>
        {fellowship.leader && <p className="fellowship-leader">Led by {leaderName(fellowship)}</p>}
      </div>
      <div className="fellowship-result-meta">
        <span className="fellowship-fact">
          <Clock size={16} aria-hidden="true" />
          <span className="sr-only">Meets </span>
          {meetingLabel(fellowship)}
        </span>
        {fellowship.meetingMode !== 'IN_PERSON' && (
          <span className="fellowship-fact">
            <MonitorPlay size={16} aria-hidden="true" />
            {fellowship.meetingMode === 'HYBRID' ? 'Also online' : 'Online'}
          </span>
        )}
        {fellowship.meetingMode !== 'ONLINE' && (
          <span className="fellowship-fact">
            <MapPin size={16} aria-hidden="true" />
            {fellowship.venueName ? `${fellowship.venueName}, ${fellowship.area}` : fellowship.area}
          </span>
        )}
        <span className="fellowship-fact">
          <UsersRound size={16} aria-hidden="true" />
          {fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}
        </span>
        <Link className="fellowship-open-link" to={href}>
          Visit fellowship <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
