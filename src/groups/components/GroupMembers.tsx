import {
  type Group,
  listGroupMembers,
  listGroupRequests,
  searchMembers,
  type GroupPerson,
  resolveGroupRequest,
  setGroupLeader,
  removeGroupMember,
  addGroupMember,
} from '../api/groups';
import { useConfirmation } from '../../components/useConfirmation';
import { useState } from 'react';
import { useLoad } from '../../hooks/useLoad';
import { toast } from 'sonner';
import { message } from '../groupForm';
import { RosterSection, RosterList, RosterButton, RosterSearch, RosterPager } from './MemberRoster';
import { Check, X, Crown, UserMinus, UserPlus } from 'lucide-react';
import { Loading } from '../../components/Loading';

export function GroupMembers({
  group,
  canRead,
  canWrite,
}: {
  group: Group;
  canRead: boolean;
  canWrite: boolean;
}) {
  const confirm = useConfirmation();
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [leaderId, setLeaderId] = useState(group.leaderMemberId ?? null);

  const roster = useLoad(
    ['groups', group.id, 'roster', canRead, canWrite],
    () =>
      Promise.all([
        canRead ? listGroupMembers(group.id) : Promise.resolve(null),
        canWrite ? listGroupRequests(group.id) : Promise.resolve(null),
      ]),
    'Could not load the group’s members.',
  );
  const [members, requests] = roster.data ?? [null, null];
  const loadError = roster.error;
  const found = useLoad(
    ['members', 'search', search, page],
    () => searchMembers(search ?? '', page),
    'Could not search members.',
    { enabled: search !== null },
  );
  const results = found.data;
  const searchError = found.error;

  async function change(action: () => Promise<null>, question?: string) {
    if (busy || (question && !(await confirm({ message: question, confirmLabel: 'Continue' }))))
      return;
    setBusy(true);
    try {
      await action();
      toast.success('Group membership updated.');
      roster.reload();
    } catch (failure) {
      toast.error(message(failure));
    } finally {
      setBusy(false);
    }
  }
  const name = (person: GroupPerson) => `${person.member.firstName} ${person.member.lastName}`;

  return (
    <div className="admin-group-members">
      {loadError && (
        <p className="roster-status" role="alert">
          {loadError}
          <button type="button" onClick={roster.reload}>
            Try again
          </button>
        </p>
      )}
      {canWrite && requests && requests.length > 0 && (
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
      )}
      {canRead && (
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
      )}
      {canWrite && group.access !== 'information-only' && (
        <RosterSection title="Add a member">
          <RosterSearch
            label="Search active members"
            value={query}
            onChange={setQuery}
            onSubmit={() => {
              setPage(1);
              setSearch(query.trim());
              if (search === query.trim()) found.reload();
            }}
          />
          {search !== null && !results && !searchError && (
            <Loading className="roster-status">Searching members…</Loading>
          )}
          {searchError && (
            <p className="roster-status" role="alert">
              {searchError}
              <button type="button" onClick={found.reload}>
                Try again
              </button>
            </p>
          )}
          {results && (
            <>
              <RosterList
                label="Member search results"
                empty="No members found."
                people={results.data.map((person) => ({
                  id: person.id,
                  name: person.name,
                  note: members?.some((entry) => entry.member.id === person.id)
                    ? 'Already a member'
                    : undefined,
                }))}
                actions={(person) => {
                  const isMember = Boolean(members?.some((entry) => entry.member.id === person.id));
                  return (
                    <RosterButton
                      label={isMember ? `${person.name} is already a member` : `Add ${person.name}`}
                      tone="add"
                      disabled={busy || isMember}
                      onClick={() => {
                        void change(() => addGroupMember(group.id, person.id));
                      }}
                    >
                      <UserPlus size={17} aria-hidden="true" />
                    </RosterButton>
                  );
                }}
              />
              <RosterPager page={results.page} totalPages={results.totalPages} onPage={setPage} />
            </>
          )}
        </RosterSection>
      )}
    </div>
  );
}
