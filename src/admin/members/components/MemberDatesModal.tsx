import { useState } from 'react';
import { Modal } from '../../../common/components/Modal';
import type { AdminMember } from '../../../common/members/types';
import type { MemberDates } from '../useMemberActions';

type Props = {
  member: AdminMember;
  dates: MemberDates;
  busy: boolean;
  onSave: (dates: MemberDates) => void;
  onClose: () => void;
};

/** Corrects a member's date of birth and wedding date. Mount it afresh for each member. */
export function MemberDatesModal({ member, dates: saved, busy, onSave, onClose }: Props) {
  const [dates, setDates] = useState(saved);
  return (
    <Modal
      open
      title={`Correct dates for ${member.name}`}
      description="Only change these dates when a correction is needed."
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
          <button
            className="btn btn-small"
            type="submit"
            form="admin-member-dates-form"
            disabled={busy}
          >
            {busy ? 'Saving…' : 'Save dates'}
          </button>
        </>
      }
    >
      <form
        id="admin-member-dates-form"
        className="cms-editor admin-modal-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(dates);
        }}
      >
        <label>
          Date of birth
          <input
            type="date"
            value={dates.dateOfBirth}
            onChange={(event) => setDates({ ...dates, dateOfBirth: event.target.value })}
          />
        </label>
        <label>
          Wedding date
          <input
            type="date"
            value={dates.weddingDate}
            onChange={(event) => setDates({ ...dates, weddingDate: event.target.value })}
          />
        </label>
      </form>
    </Modal>
  );
}
