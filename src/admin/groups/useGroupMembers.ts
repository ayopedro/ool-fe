import { useState } from 'react';
import { toast } from 'sonner';
import { useConfirmation } from '../../common/components/useConfirmation';
import { useLoad } from '../../common/hooks/useLoad';
import {
  type Group,
  type GroupPerson,
  listGroupMembers,
  listGroupRequests,
  searchMembers,
} from '../../common/groups/api/groups';
import { message } from './groupForm';

export const personName = (person: GroupPerson) =>
  `${person.member.firstName} ${person.member.lastName}`;

export function useGroupMembers(group: Group, canRead: boolean, canWrite: boolean) {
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

  const runSearch = () => {
    setPage(1);
    setSearch(query.trim());
    if (search === query.trim()) found.reload();
  };
  const isMember = (id: string) => Boolean(members?.some((entry) => entry.member.id === id));

  return {
    group,
    canWrite,
    busy,
    query,
    setQuery,
    search,
    setPage,
    runSearch,
    leaderId,
    setLeaderId,
    roster,
    members,
    requests,
    loadError,
    found,
    results,
    searchError,
    change,
    isMember,
  };
}

export type GroupMembersState = ReturnType<typeof useGroupMembers>;
