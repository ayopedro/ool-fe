import { UserPlus } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { addGroupMember } from '../../../common/groups/api/groups';
import type { GroupMembersState } from '../useGroupMembers';
import {
  RosterButton,
  RosterList,
  RosterPager,
  RosterSearch,
  RosterSection,
} from '../../../common/groups/components/MemberRoster';

export function GroupMemberSearch({ state }: { state: GroupMembersState }) {
  const {
    group,
    query,
    setQuery,
    runSearch,
    search,
    results,
    searchError,
    found,
    busy,
    change,
    isMember,
    setPage,
  } = state;
  return (
    <RosterSection title="Add a member">
      <RosterSearch
        label="Search active members"
        value={query}
        onChange={setQuery}
        onSubmit={runSearch}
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
              note: isMember(person.id) ? 'Already a member' : undefined,
            }))}
            actions={(person) => {
              const member = isMember(person.id);
              return (
                <RosterButton
                  label={member ? `${person.name} is already a member` : `Add ${person.name}`}
                  tone="add"
                  disabled={busy || member}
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
  );
}
