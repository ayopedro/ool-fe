import { Crown, UserMinus } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { removeGroupMember, setGroupLeader } from '../../../common/groups/api/groups';
import { type GroupMembersState, personName as name } from '../useGroupMembers';
import {
  RosterButton,
  RosterList,
  RosterSection,
} from '../../../common/groups/components/MemberRoster';

export function GroupMemberList({ state }: { state: GroupMembersState }) {
  const { group, members, loadError, leaderId, setLeaderId, busy, change } = state;
  const { canWrite } = state;
  return (
    <RosterSection title="Members" count={members?.length}>
      {!members && !loadError ? (
        <Loading className="roster-status">Loading members…</Loading>
      ) : (
        members && (
          <RosterList
            label="Current members"
            empty="No members yet."
            people={members.map((person) => ({
              id: person.member.id,
              name: name(person),
              note:
                person.member.id === leaderId
                  ? 'Group leader · moderates, approves requests and manages events'
                  : undefined,
            }))}
            actions={
              canWrite
                ? (person) => (
                    <>
                      {person.id !== leaderId && (
                        <RosterButton
                          label={`Make ${person.name} the group leader`}
                          tone="add"
                          disabled={busy}
                          onClick={() => {
                            void change(async () => {
                              await setGroupLeader(group.id, person.id);
                              setLeaderId(person.id);
                              return null;
                            }, `Make ${person.name} the leader of ${group.name}? They’ll be able to moderate its wall, approve join requests and manage its events.`);
                          }}
                        >
                          <Crown size={17} aria-hidden="true" />
                        </RosterButton>
                      )}
                      {person.id === leaderId && (
                        <RosterButton
                          label={`Stop ${person.name} leading the group`}
                          tone="danger"
                          disabled={busy}
                          onClick={() => {
                            void change(async () => {
                              await setGroupLeader(group.id, null);
                              setLeaderId(null);
                              return null;
                            }, `Stop ${person.name} leading ${group.name}?`);
                          }}
                        >
                          <Crown size={17} aria-hidden="true" />
                        </RosterButton>
                      )}
                      <RosterButton
                        label={`Remove ${person.name}`}
                        tone="danger"
                        disabled={busy || person.id === leaderId}
                        onClick={() => {
                          void change(
                            () => removeGroupMember(group.id, person.id),
                            `Remove ${person.name} from ${group.name}?`,
                          );
                        }}
                      >
                        <UserMinus size={17} aria-hidden="true" />
                      </RosterButton>
                    </>
                  )
                : undefined
            }
          />
        )
      )}
    </RosterSection>
  );
}
