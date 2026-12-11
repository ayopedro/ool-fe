import { useState } from 'react';
import { toast } from 'sonner';
import { useConfirmation } from '../../common/components/useConfirmation';
import { errorMessage } from '../../common/lib/errors';
import { queryClient } from '../../common/lib/queryClient';
import {
  approveMembershipRequest,
  rejectMembershipRequest,
  removeFellowshipMember,
  setFellowshipLeader,
} from '../../common/fellowships/api/fellowships';
import type { Fellowship } from '../../common/fellowships/api/types';
import { useFellowshipMembers, useMembershipRequests } from '../../common/fellowships/queries';

/** A fellowship's members and join requests, and what an admin can do with them. */
export function useFellowshipRoster(fellowship: Fellowship) {
  const confirm = useConfirmation();
  const members = useFellowshipMembers(fellowship.id);
  const requests = useMembershipRequests(fellowship.id, true);
  const [busy, setBusy] = useState(false);

  /** Run one change after an optional confirmation, then reload both lists. */
  async function change(
    action: () => Promise<unknown>,
    done: string,
    question?: { message: string; confirmLabel: string },
  ) {
    if (busy || (question && !(await confirm(question)))) return;
    setBusy(true);
    try {
      await action();
      toast.success(done);
      members.reload();
      requests.reload();
      void queryClient.invalidateQueries({ queryKey: ['fellowships', 'admin'] });
    } catch (failure) {
      toast.error(errorMessage(failure, 'The fellowship could not be updated.'));
    } finally {
      setBusy(false);
    }
  }

  const id = fellowship.id;
  return {
    members,
    requests,
    busy,
    approve: (memberId: string) =>
      change(() => approveMembershipRequest(id, memberId), 'Membership approved.'),
    decline: (memberId: string, name: string) =>
      change(() => rejectMembershipRequest(id, memberId), 'Request declined.', {
        message: `Decline ${name}’s request to join ${fellowship.name}?`,
        confirmLabel: 'Decline',
      }),
    makeLeader: (memberId: string, name: string) =>
      change(() => setFellowshipLeader(id, memberId), `${name} now leads the fellowship.`, {
        message: `Make ${name} the leader of ${fellowship.name}? They’ll approve join requests and moderate its wall.`,
        confirmLabel: 'Make leader',
      }),
    clearLeader: (name: string) =>
      change(() => setFellowshipLeader(id, null), 'The fellowship has no leader now.', {
        message: `Stop ${name} leading ${fellowship.name}? They stay a member.`,
        confirmLabel: 'Stop leading',
      }),
    remove: (memberId: string, name: string) =>
      change(() => removeFellowshipMember(id, memberId), 'Member removed.', {
        message: `Remove ${name} from ${fellowship.name}?`,
        confirmLabel: 'Remove member',
      }),
  };
}

export type FellowshipRoster = ReturnType<typeof useFellowshipRoster>;
