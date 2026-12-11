import type { Department } from '../../../common/departments/types';
import { useDepartmentRoster } from '../useDepartmentRoster';
import { DepartmentRequests } from '../../../common/departments/components/DepartmentRequests';
import { LeaderAccessNote } from './LeaderAccessNote';
import {
  RosterSection,
  RosterList,
  RosterButton,
  RosterSearch,
  RosterPager,
} from '../../../common/groups/components/MemberRoster';
import { Loading } from '../../../common/components/Loading';
import { Crown, UserMinus, UserPlus } from 'lucide-react';

export function DepartmentMembers({ department }: { department: Department }) {
  const {
    detail,
    members,
    error,
    query,
    setQuery,
    page,
    setPage,
    search,
    setSearch,
    found,
    results,
    totalPages,
    searchError,
    busy,
    leaderId,
    lead,
    newLeader,
    dismissNewLeader,
    change,
  } = useDepartmentRoster(department);
  return (
    <div className="admin-group-members">
      {error && (
        <p className="roster-status" role="alert">
          {error}
          <button type="button" onClick={detail.reload}>
            Reload members
          </button>
        </p>
      )}
      <DepartmentRequests departmentId={department.id} onResolved={detail.reload} />
      <LeaderAccessNote
        leader={newLeader}
        departmentName={department.name}
        onDismiss={dismissNewLeader}
      />
      <RosterSection title="Members" count={members?.length}>
        {!members && !error ? (
          <Loading className="roster-status">Loading members…</Loading>
        ) : (
          members && (
            <RosterList
              label="Department members"
              empty="No members yet. Search below to add people."
              people={members.map((member) => ({
                id: member.id,
                name: `${member.firstName} ${member.lastName}`,
                note:
                  member.id === leaderId
                    ? 'Leader · approves requests, moderates the wall and manages the rota'
                    : undefined,
              }))}
              actions={(person) => {
                const isLeader = person.id === leaderId;
                return (
                  <>
                    <RosterButton
                      label={
                        isLeader
                          ? `Stop ${person.name} leading the department`
                          : `Make ${person.name} the leader`
                      }
                      tone={isLeader ? 'danger' : 'add'}
                      disabled={busy}
                      onClick={() => {
                        void lead(isLeader ? null : person.id, person.name);
                      }}
                    >
                      <Crown size={17} aria-hidden="true" />
                    </RosterButton>
                    <RosterButton
                      label={`Remove ${person.name}`}
                      tone="danger"
                      disabled={busy}
                      onClick={() => {
                        void change(person.id, false, person.name);
                      }}
                    >
                      <UserMinus size={17} aria-hidden="true" />
                    </RosterButton>
                  </>
                );
              }}
            />
          )
        )}
      </RosterSection>
      <RosterSection title="Add a member">
        <RosterSearch
          label="Search active members"
          value={query}
          onChange={setQuery}
          onSubmit={() => {
            setPage(1);
            setSearch(query.trim());
          }}
        />
        {searchError && (
          <p className="roster-status" role="alert">
            {searchError}
            <button type="button" onClick={found.reload}>
              Try again
            </button>
          </p>
        )}
        {search !== null && !results && !searchError && (
          <Loading className="roster-status">Searching…</Loading>
        )}
        {results && (
          <>
            <RosterList
              label="Member search results"
              empty="No members found."
              people={results.map((member) => ({
                id: member.id,
                name: member.name,
                note: members?.some((item) => item.id === member.id)
                  ? 'Already a member'
                  : undefined,
              }))}
              actions={(person) => {
                const isMember = Boolean(members?.some((item) => item.id === person.id));
                return (
                  <RosterButton
                    label={isMember ? `${person.name} is already a member` : `Add ${person.name}`}
                    tone="add"
                    disabled={busy || isMember}
                    onClick={() => {
                      void change(person.id, true, person.name);
                    }}
                  >
                    <UserPlus size={17} aria-hidden="true" />
                  </RosterButton>
                );
              }}
            />
            <RosterPager page={page} totalPages={totalPages} onPage={setPage} />
          </>
        )}
      </RosterSection>
    </div>
  );
}
