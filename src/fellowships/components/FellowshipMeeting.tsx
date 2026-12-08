import { MapPin, MonitorPlay, UsersRound } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import { NewTabIndicator } from '../../components/NewTabIndicator';
import type { Fellowship } from '../api/types';
import { meetingLabel, safeMeetingUrl } from '../format';
import { useMeetingLocation } from '../queries';

const modeLabels = { ONLINE: 'Online', HYBRID: 'Online and in person', IN_PERSON: 'In person' };

/** When and where the fellowship meets. The address is for signed-in people only. */
export function FellowshipMeeting({ fellowship }: { fellowship: Fellowship }) {
  const { user } = useAuth();
  const inPerson = fellowship.meetingMode !== 'ONLINE';
  const online = fellowship.meetingMode !== 'IN_PERSON';
  const showLocation = Boolean(user && inPerson);
  const meeting = useMeetingLocation(inPerson ? fellowship.id : undefined, showLocation);
  const location = showLocation ? meeting.data : null;
  const locationError = showLocation ? meeting.error : null;
  const locationLoading = showLocation && meeting.query.isFetching;
  const onlineMeetingUrl = safeMeetingUrl(fellowship.onlineMeetingUrl);

  return (
    <section className="fellowship-meeting" aria-labelledby="fellowship-meeting-title">
      <div className="fellowship-meeting-icon" aria-hidden="true">
        {fellowship.meetingMode === 'IN_PERSON' ? <MapPin /> : <MonitorPlay />}
      </div>
      <div className="fellowship-meeting-copy">
        <h2 id="fellowship-meeting-title">Weekly gathering</h2>
        <p>{meetingLabel(fellowship)}</p>
        <p>
          {modeLabels[fellowship.meetingMode]}
          {fellowship.venueName ? ` · ${fellowship.venueName}` : ''}
        </p>
        {inPerson && (
          <div className="fellowship-location">
            {!user ? (
              <p>
                <MapPin size={16} aria-hidden="true" />
                Sign in to see the meeting address.
              </p>
            ) : location ? (
              <p>
                <MapPin size={16} aria-hidden="true" />
                {location}
              </p>
            ) : locationError ? (
              <p className="fellowship-error" role="alert">
                {locationError}
              </p>
            ) : locationLoading ? (
              <Loading>Loading meeting address…</Loading>
            ) : (
              <p>No meeting address has been provided.</p>
            )}
          </div>
        )}
        {online && onlineMeetingUrl && (
          <a className="link" href={onlineMeetingUrl} target="_blank" rel="noopener noreferrer">
            Open online meeting <NewTabIndicator />
          </a>
        )}
        {online && fellowship.onlineMeetingUrl && !onlineMeetingUrl && (
          <p className="fellowship-error">
            The online meeting link is invalid. Contact the fellowship leader.
          </p>
        )}
      </div>
      <p className="fellowship-member-count">
        <UsersRound size={17} aria-hidden="true" />
        {fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}
      </p>
    </section>
  );
}
