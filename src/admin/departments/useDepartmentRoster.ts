import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { useConfirmation } from '../../common/components/useConfirmation';
import { errorMessage } from '../../common/lib/errors';
import { useDepartmentMembers, useMemberSearchPage } from '../../common/departments/queries';
import type { Department } from '../../common/departments/types';

/** A department's members, the member search, and adding, removing and choosing the leader. */
export function useDepartmentRoster(department: Department) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const detail = useDepartmentMembers(department.id);
  const members = detail.data?.members ?? null;
  const { error } = detail;
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState<string | null>(null);
  const found = useMemberSearchPage(search, page);
  const results = found.data?.data ?? null;
  const totalPages = found.data?.totalPages ?? 0;
  const searchError = found.error;
  const [busy, setBusy] = useState(false);
  const [leaderId, setLeaderId] = useState(department.leaderMemberId ?? null);
  /** The leader just chosen here, so whoever manages access can review theirs. */
  const [newLeader, setNewLeader] = useState<{ userId: string; name: string } | null>(null);

  /** Choose the department's leader from its members, or leave it without one. */
  async function lead(memberId: string | null, name: string) {
    if (
      busy ||
      !(await confirm(
        memberId
          ? {
              message: `Make ${name} the leader of ${department.name}? They’ll approve join requests, moderate its wall and manage its rota.`,
              confirmLabel: 'Make leader',
            }
          : { message: `Stop ${name} leading ${department.name}?`, confirmLabel: 'Stop leading' },
      ))
    )
      return;
    setBusy(true);
    try {
      const saved = await request<Department>(
        `departments/${encodeURIComponent(department.id)}`,
        'PATCH',
        { leaderMemberId: memberId },
      );
      setLeaderId(memberId);
      setNewLeader(memberId && saved.leaderUserId ? { userId: saved.leaderUserId, name } : null);
      toast.success(
        memberId ? `${name} now leads the department.` : 'The department has no leader now.',
      );
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not change the leader.'));
    } finally {
      setBusy(false);
    }
  }
  async function change(memberId: string, adding: boolean, name: string) {
    if (
      busy ||
      (!adding &&
        !(await confirm({
          message:
            memberId === leaderId
              ? `Remove ${name} from ${department.name}? They lead it, so it will have no leader.`
              : `Remove ${name} from ${department.name}?`,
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
      if (!adding && memberId === leaderId) setLeaderId(null);
      detail.reload();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not update membership.'));
    } finally {
      setBusy(false);
    }
  }

  return {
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
    dismissNewLeader: () => setNewLeader(null),
    change,
  };
}
