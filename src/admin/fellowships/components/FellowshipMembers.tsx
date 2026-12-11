import { Check, Crown, UserMinus, X } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import {
  RosterButton,
  RosterList,
  RosterSection,
} from '../../../common/groups/components/MemberRoster';
import type { Fellowship } from '../../../common/fellowships/api/types';
import { useFellowshipRoster } from '../useFellowshipRoster';

const fullName = (person: { firstName: string; lastName: string }) =>
  `${person.firstName} ${person.lastName}`;

/** Join requests and members of a house fellowship, where admins choose its leader. */
export function FellowshipMembers({
  fellowship,
  canLead,
}: {
  fellowship: Fellowship;
  /** Whether this person may choose the leader (fellowships:manage). */
  canLead: boolean;
}) {
  const roster = useFellowshipRoster(fellowship);
  const { members, requests, busy } = roster;
  const pending = requests.data ?? [];
  const people = members.data;
  const leader = people?.find((person) => person.isLeader);

  return (
    <div className="admin-group-members">
      {requests.error && (
        <p className="roster-status" role="alert">
          {requests.error}
          <button type="button" onClick={requests.reload}>
            Try again
          </button>
        </p>
      )}
      {pending.length > 0 && (
        <RosterSection title="Join requests" count={pending.length}>
          <RosterList
            label="Join requests"
            empty="No pending requests."
            people={pending.map((request) => ({
              id: request.member.id,
              name: fullName(request.member),
              note: 'Wants to join',
            }))}
            actions={(person) => (
              <>
                <RosterButton
                  label={`Approve ${person.name}`}
                  tone="add"
                  disabled={busy}
                  onClick={() => {
                    void roster.approve(person.id);
                  }}
                >
                  <Check size={17} aria-hidden="true" />
                </RosterButton>
                <RosterButton
                  label={`Decline ${person.name}`}
                  tone="danger"
                  disabled={busy}
                  onClick={() => {
                    void roster.decline(person.id, person.name);
                  }}
                >
                  <X size={17} aria-hidden="true" />
                </RosterButton>
              </>
            )}
          />
        </RosterSection>
      )}
      <RosterSection title="Members" count={people?.length}>
        {members.error ? (
          <p className="roster-status" role="alert">
            {members.error}
            <button type="button" onClick={members.reload}>
              Try again
            </button>
          </p>
        ) : !people ? (
          <Loading className="roster-status">Loading members…</Loading>
        ) : (
          <RosterList
            label="Fellowship members"
            empty="No members yet. Approved join requests appear here."
            people={people.map((person) => ({
              id: person.id,
              name: fullName(person),
              note: person.isLeader
                ? 'Leader · approves join requests and moderates the wall'
                : undefined,
            }))}
            actions={(person) => {
              const isLeader = person.id === leader?.id;
              return (
                <>
                  {canLead && (
                    <RosterButton
                      label={
                        isLeader
                          ? `Stop ${person.name} leading the fellowship`
                          : `Make ${person.name} the leader`
                      }
                      tone={isLeader ? 'danger' : 'add'}
                      disabled={busy}
                      onClick={() => {
                        void (isLeader
                          ? roster.clearLeader(person.name)
                          : roster.makeLeader(person.id, person.name));
                      }}
                    >
                      <Crown size={17} aria-hidden="true" />
                    </RosterButton>
                  )}
                  <RosterButton
                    label={
                      isLeader
                        ? `Choose another leader before removing ${person.name}`
                        : `Remove ${person.name}`
                    }
                    tone="danger"
                    disabled={busy || isLeader}
                    onClick={() => {
                      void roster.remove(person.id, person.name);
                    }}
                  >
                    <UserMinus size={17} aria-hidden="true" />
                  </RosterButton>
                </>
              );
            }}
          />
        )}
      </RosterSection>
    </div>
  );
}
