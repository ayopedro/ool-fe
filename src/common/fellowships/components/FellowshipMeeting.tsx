import { CalendarClock, MapPin, UserRound, UsersRound, Video } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import { NewTabIndicator } from '../../components/NewTabIndicator';
import { InfoItem } from '../../community/components/CommunityHeader';
import type { Fellowship } from '../api/types';
import { leaderName, meetingLabel, MODE_LABELS, safeMeetingUrl } from '../format';
import { useMeetingLocation } from '../queries';

/** The meeting address, for signed-in people when the fellowship meets in person. */
function useAddress(fellowship: Fellowship) {
  const { user } = useAuth();
  const inPerson = fellowship.meetingMode !== 'ONLINE';
  const show = Boolean(user && inPerson);
  const meeting = useMeetingLocation(inPerson ? fellowship.id : undefined, show);
  return {
    inPerson,
    signedIn: Boolean(user),
    address: show ? meeting.data : null,
    error: show ? meeting.error : null,
    loading: show && meeting.query.isFetching,
  };
}

/** Whether they belong to the fellowship, so may have its online meeting link. */
function isInside(fellowship: Fellowship) {
  const status = fellowship.currentUserMembershipState;
  return status === 'MEMBER' || status === 'LEADER';
}

function mapLink(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/**
 * Icon buttons for getting to the meeting: the online meeting link, and the address on a map.
 * Each is greyed out until there is somewhere to go.
 */
export function MeetingButtons({
  fellowship,
  inPortal,
}: {
  fellowship: Fellowship;
  /** The online meeting link is only for members, in Oasis Connect. */
  inPortal: boolean;
}) {
  const online = inPortal && isInside(fellowship) && fellowship.meetingMode !== 'IN_PERSON';
  const meetingUrl = safeMeetingUrl(fellowship.onlineMeetingUrl);
  const { inPerson, signedIn, address } = useAddress(fellowship);
  return (
    <>
      {online &&
        (meetingUrl ? (
          <a
            className="community-icon-button"
            href={meetingUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join the online meeting (opens in a new tab)"
            title="Join the online meeting"
          >
            <Video size={20} aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            className="community-icon-button"
            disabled
            aria-label="No online meeting link yet"
            title="No online meeting link yet"
          >
            <Video size={20} aria-hidden="true" />
          </button>
        ))}
      {inPerson &&
        (address ? (
          <a
            className="community-icon-button"
            href={mapLink(address)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open the meeting place in maps (opens in a new tab)"
            title="Open in maps"
          >
            <MapPin size={20} aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            className="community-icon-button"
            disabled
            aria-label={signedIn ? 'No meeting address yet' : 'Sign in to see the address'}
            title={signedIn ? 'No meeting address yet' : 'Sign in to see the address'}
          >
            <MapPin size={20} aria-hidden="true" />
          </button>
        ))}
    </>
  );
}

/** Everything about the fellowship, for its info dialog. */
export function FellowshipFacts({
  fellowship,
  inPortal,
  brief = false,
}: {
  fellowship: Fellowship;
  /** The online meeting link and member count are only shown in Oasis Connect. */
  inPortal: boolean;
  /** Only when and where, for a page that shows the description and leader itself. */
  brief?: boolean;
}) {
  const online = inPortal && isInside(fellowship) && fellowship.meetingMode !== 'IN_PERSON';
  const meetingUrl = safeMeetingUrl(fellowship.onlineMeetingUrl);
  const { inPerson, signedIn, address, error, loading } = useAddress(fellowship);
  const status = fellowship.currentUserMembershipState;
  return (
    <>
      {!brief && fellowship.description && <p>{fellowship.description}</p>}
      <dl>
        {!brief && (
          <InfoItem icon={<UserRound size={16} />} label="Led by">
            {leaderName(fellowship)}
          </InfoItem>
        )}
        <InfoItem icon={<CalendarClock size={16} />} label="Meets">
          {meetingLabel(fellowship)}
          <br />
          {MODE_LABELS[fellowship.meetingMode]}
          {fellowship.venueName ? ` · ${fellowship.venueName}` : ''}
        </InfoItem>
        {inPerson && (
          <InfoItem icon={<MapPin size={16} />} label="Address">
            {!signedIn ? (
              'Sign in to see the meeting address.'
            ) : address ? (
              <a className="link" href={mapLink(address)} target="_blank" rel="noopener noreferrer">
                {address} <NewTabIndicator />
              </a>
            ) : error ? (
              <span className="fellowship-error" role="alert">
                {error}
              </span>
            ) : loading ? (
              <Loading>Loading meeting address…</Loading>
            ) : (
              'No meeting address has been provided.'
            )}
          </InfoItem>
        )}
        {online && (
          <InfoItem icon={<Video size={16} />} label="Online meeting">
            {meetingUrl ? (
              <a className="link" href={meetingUrl} target="_blank" rel="noopener noreferrer">
                Join the online meeting <NewTabIndicator />
              </a>
            ) : fellowship.onlineMeetingUrl ? (
              <span className="fellowship-error">
                The link is invalid. Contact the fellowship leader.
              </span>
            ) : (
              'No link has been added yet.'
            )}
          </InfoItem>
        )}
        {inPortal && fellowship.memberCount !== null && (
          <InfoItem icon={<UsersRound size={16} />} label="Members">
            {fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}
            {status === 'LEADER' ? ', led by you' : status === 'MEMBER' ? ', including you' : ''}
          </InfoItem>
        )}
      </dl>
    </>
  );
}
