import { interestLabel } from '../../../common/newcomers/api/newcomers';
import { Modal } from '../../../common/components/Modal';
import { formatDateTime } from '../../../common/lib/dates';
import { Loading } from '../../../common/components/Loading';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useNewcomerDetail } from '../useNewcomerDetail';
import { NewMemberFollowUp } from './NewMemberFollowUp';
import { NewMemberNotes } from './NewMemberNotes';

export function NewMemberDetail({
  id,
  onClose,
  onChanged,
}: {
  id: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const state = useNewcomerDetail(id, onChanged);
  const { person, error } = state;

  return (
    <Modal
      open
      size="large"
      title={person?.name ?? 'New member'}
      description={
        person
          ? `${person.source === 'team' ? 'Added by the team' : 'Filled in the website form'} on ${formatDateTime(person.createdAt)}`
          : undefined
      }
      onClose={onClose}
    >
      {error ? (
        <p role="alert">{error}</p>
      ) : !person ? (
        <Loading>Loading…</Loading>
      ) : (
        <div className="new-member-detail">
          <div className="new-member-contact">
            {person.email && (
              <a href={`mailto:${person.email}`}>
                <Mail size={15} aria-hidden="true" />
                {person.email}
              </a>
            )}
            {person.phone && (
              <a href={`tel:${person.phone.replace(/[^\d+]/g, '')}`}>
                <Phone size={15} aria-hidden="true" />
                {person.phone}
              </a>
            )}
            {person.area && (
              <span>
                <MapPin size={15} aria-hidden="true" />
                {person.area}
              </span>
            )}
          </div>
          <NewMemberFollowUp id={id} person={person} state={state} />
          <dl className="new-member-facts">
            {person.heardFrom && (
              <div>
                <dt>Heard about us</dt>
                <dd>{person.heardFrom}</dd>
              </div>
            )}
            {person.interests.length > 0 && (
              <div>
                <dt>Interested in</dt>
                <dd className="new-members-interests">
                  {person.interests.map((item) => (
                    <span key={item}>{interestLabel(item)}</span>
                  ))}
                </dd>
              </div>
            )}
            <div>
              <dt>Call or visit</dt>
              <dd>
                {person.wantsVisit ? 'Yes, they’d like someone to get in touch' : 'Not requested'}
              </dd>
            </div>
            {person.prayerRequest && (
              <div>
                <dt>Prayer request</dt>
                <dd>{person.prayerRequest}</dd>
              </div>
            )}
            {person.message && (
              <div>
                <dt>Anything else</dt>
                <dd>{person.message}</dd>
              </div>
            )}
          </dl>
          <NewMemberNotes id={id} person={person} state={state} />
        </div>
      )}
    </Modal>
  );
}
