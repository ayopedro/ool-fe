import { useState } from 'react';
import { Modal, ModalActions } from '../../../common/components/Modal';
import type { AdminMember } from '../../../common/members/types';
import type { MemberDates } from '../useMemberActions';

type Props = {
  member: AdminMember;
  dates: MemberDates;
  busy: boolean;
  onSave: (dates: MemberDates) => void;
  onClose: () => void;
};

/**
 * Corrects a member's wedding date. Members change their own birthday and age range: no year of
 * birth is kept. Mount it afresh for each member.
 */
export function MemberDatesModal({ member, dates: saved, busy, onSave, onClose }: Props) {
  const [dates, setDates] = useState(saved);
  return (
    <Modal
      open
      title={`Correct the wedding date for ${member.name}`}
      description="Only change it when a correction is needed. Members change their own birthday."
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <ModalActions onCancel={onClose} form="admin-member-dates-form" busy={busy}>
          Save
        </ModalActions>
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
