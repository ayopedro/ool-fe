import { Check, X } from 'lucide-react';
import { resolveGroupRequest } from '../../../common/groups/api/groups';
import { type GroupMembersState, personName as name } from '../useGroupMembers';
import {
  RosterButton,
  RosterList,
  RosterSection,
} from '../../../common/groups/components/MemberRoster';

export function GroupJoinRequests({ state }: { state: GroupMembersState }) {
  const { group, requests, busy, change } = state;
  if (!requests?.length) return null;
  return (
    <RosterSection title="Join requests" count={requests.length}>
      <RosterList
        label="Join requests"
        empty="No pending requests."
        people={requests.map((person) => ({
          id: person.member.id,
          name: name(person),
          note: 'Wants to join',
        }))}
        actions={(person) => (
          <>
            <RosterButton
              label={`Approve ${person.name}`}
              tone="add"
              disabled={busy}
              onClick={() => {
                void change(() => resolveGroupRequest(group.id, person.id, true));
              }}
            >
              <Check size={17} aria-hidden="true" />
            </RosterButton>
            <RosterButton
              label={`Reject ${person.name}`}
              tone="danger"
              disabled={busy}
              onClick={() => {
                void change(
                  () => resolveGroupRequest(group.id, person.id, false),
                  `Reject ${person.name}’s request?`,
                );
              }}
            >
              <X size={17} aria-hidden="true" />
            </RosterButton>
          </>
        )}
      />
    </RosterSection>
  );
}
