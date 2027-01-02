import { Link } from 'react-router-dom';
import { ageBandLabel } from '../../../common/members/birthday';
import { CalendarDays, Pencil } from 'lucide-react';
import { Modal } from '../../../common/components/Modal';
import { formatDateTime } from '../../../common/lib/dates';
import type { AdminMember } from '../../../common/members/types';
import { StatusBadge } from './StatusBadge';

type Props = {
  member: AdminMember;
  busy: boolean;
  onClose: () => void;
  /** Left out when the admin may not do that. */
  onEdit?: () => void;
  onEditDates?: () => void;
};

const genders = { UNSPECIFIED: 'Not given (or prefer not to say)', FEMALE: 'Female', MALE: 'Male' };

/** A member's details, read-only. */
export function MemberDetailsModal({ member, busy, onClose, onEdit, onEditDates }: Props) {
  const details: [string, React.ReactNode][] = [
    ['First name', member.firstName],
    ['Last name', member.lastName],
    ['Email', member.email],
    ['Phone', member.phone ?? 'Not provided'],
    ['Gender', genders[member.gender] ?? 'Male'],
  ];
  const ageBand = ageBandLabel(member.ageBand);
  if (ageBand) details.push(['Age range', ageBand]);
  details.push(
    ['Status', <StatusBadge key="status" status={member.status} />],
    ['Last signed in', member.lastLogin ? formatDateTime(member.lastLogin) : 'Never'],
  );
  return (
    <Modal
      open
      title={member.name}
      description={member.email}
      onClose={onClose}
      footer={
        <>
          <Link
            className="admin-outline-button"
            to={`/portal/people/${encodeURIComponent(member.id)}`}
          >
            Open member profile
          </Link>
          {onEditDates && (
            <button className="btn btn-small" type="button" disabled={busy} onClick={onEditDates}>
              <CalendarDays size={16} aria-hidden="true" />
              Correct wedding date
            </button>
          )}
          {onEdit && (
            <button className="btn btn-small" type="button" disabled={busy} onClick={onEdit}>
              <Pencil size={16} aria-hidden="true" />
              Edit
            </button>
          )}
        </>
      }
    >
      <dl className="admin-member-view">
        {details.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
