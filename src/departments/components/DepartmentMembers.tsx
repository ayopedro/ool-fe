import type { Department, DepartmentMember } from '../types';
import { useAuth } from '../../auth/useAuth';
import { useConfirmation } from '../../components/useConfirmation';
import { useLoad } from '../../hooks/useLoad';
import { useState } from 'react';
import { PAGE_SIZE } from '../../components/pageSize';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { DepartmentRequests } from './DepartmentRequests';
import {
  RosterSection,
  RosterList,
  RosterButton,
  RosterSearch,
  RosterPager,
} from '../../groups/components/MemberRoster';
import { Loading } from '../../components/Loading';
import { UserMinus, UserPlus } from 'lucide-react';

export function DepartmentMembers({ department }: { department: Department }) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const detail = useLoad(
    ['departments', department.id, 'detail'],
    () =>
      request<{ members: DepartmentMember[] }>(`departments/${encodeURIComponent(department.id)}`),
    'Could not load members.',
  );
  const members = detail.data?.members ?? null;
  const { error } = detail;
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState<string | null>(null);
  const found = useLoad(
    ['members', 'search', search, page],
    () =>
      request<{ data: { id: string; name: string }[]; totalPages: number }>(
        `members?${new URLSearchParams({ search: search ?? '', page: String(page), pageSize: String(PAGE_SIZE) })}`,
      ),
    'Could not search members.',
    { enabled: search !== null },
  );
  const results = found.data?.data ?? null;
  const totalPages = found.data?.totalPages ?? 0;
  const searchError = found.error;
  const [busy, setBusy] = useState(false);
  async function change(memberId: string, adding: boolean, name: string) {
    if (
      busy ||
      (!adding &&
        !(await confirm({
          message: `Remove ${name} from ${department.name}?`,
          confirmLabel: 'Remove member',
        })))
    )
      return;
    setBusy(true);
    try {
      await request(
        `departments/${encodeURIComponent(department.id)}/members/${encodeURIComponent(memberId)}`,
        adding ? 'PUT' : 'DELETE',
      );
      toast.success(adding ? 'Member added.' : 'Member removed.');
      detail.reload();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not update membership.'));
    } finally {
      setBusy(false);
    }
  }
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
              }))}
              actions={(person) => (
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
              )}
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
