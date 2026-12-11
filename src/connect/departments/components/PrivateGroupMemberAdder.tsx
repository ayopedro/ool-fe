import { useState } from 'react';
import { type MemberOption, MemberSelect } from '../../../common/components/MemberSelect';
import { addGroupMember } from '../../../common/groups/api/groups';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';

export function PrivateGroupMemberAdder({
  groupId,
  onAdded,
}: {
  groupId: string;
  onAdded: () => void;
}) {
  const [member, setMember] = useState<MemberOption | null>(null);
  const [busy, setBusy] = useState(false);
  async function add() {
    if (!member || busy) return;
    setBusy(true);
    try {
      await addGroupMember(groupId, member.id);
      toast.success(`${member.name} was added to the group.`);
      setMember(null);
      onAdded();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not add the member.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="dept-wall-requests" aria-labelledby="private-group-add-label">
      <h3 id="private-group-add-label">Add a member</h3>
      <MemberSelect
        value={member}
        onChange={setMember}
        labelledBy="private-group-add-label"
        disabled={busy}
      />
      <button
        className="btn btn-small"
        type="button"
        disabled={!member || busy}
        onClick={() => {
          void add();
        }}
      >
        Add member
      </button>
    </section>
  );
}
