import { useState } from 'react';
import { Modal } from '../../../common/components/Modal';
import type { AdminMember, Member } from '../../../common/members/types';
import type { MemberDetails } from '../useMemberActions';
import { StatusBadge } from './StatusBadge';

type Props = {
  member: AdminMember;
  busy: boolean;
  error: string | null;
  onSave: (details: MemberDetails) => void;
  onClose: () => void;
};

/** Edits a member's name, phone and gender. Mount it afresh for each member. */
export function MemberEditModal({ member, busy, error, onSave, onClose }: Props) {
  const [details, setDetails] = useState<MemberDetails>({
    firstName: member.firstName,
    lastName: member.lastName,
    phone: member.phone ?? '',
    gender: member.gender,
  });
  const change = (patch: Partial<MemberDetails>) =>
    setDetails((current) => ({ ...current, ...patch }));
  return (
    <Modal
      open
      title={`Edit ${member.name}`}
      description={member.email}
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="btn btn-small" type="submit" form="admin-member-form" disabled={busy}>
            {busy ? 'Saving…' : 'Save member'}
          </button>
        </>
      }
    >
      <form
        id="admin-member-form"
        className="cms-editor admin-modal-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(details);
        }}
      >
        <label>
          First name
          <input
            value={details.firstName}
            required
            maxLength={100}
            onChange={(event) => change({ firstName: event.target.value })}
            autoFocus
          />
        </label>
        <label>
          Last name
          <input
            value={details.lastName}
            required
            maxLength={100}
            onChange={(event) => change({ lastName: event.target.value })}
          />
        </label>
        <label>
          Phone
          <input
            value={details.phone}
            type="tel"
            maxLength={40}
            onChange={(event) => change({ phone: event.target.value })}
            placeholder="Not provided"
          />
        </label>
        <label>
          Gender
          <select
            value={details.gender}
            onChange={(event) => change({ gender: event.target.value as Member['gender'] })}
          >
            <option value="UNSPECIFIED">Not given (or prefer not to say)</option>
            <option value="FEMALE">Female</option>
            <option value="MALE">Male</option>
          </select>
        </label>
        <p className="admin-member-modal-status">
          Account status <StatusBadge status={member.status} />
        </p>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
