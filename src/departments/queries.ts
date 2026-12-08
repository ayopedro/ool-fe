import { useQuery } from '@tanstack/react-query';
import { listGroupMembers } from '../groups/api/groups';

/** A group's members, for putting them on its rota. Departments include theirs in their details. */
export function useGroupMembers(groupId: string | null, version: number) {
  const { data = null } = useQuery({
    queryKey: ['groups', groupId, 'members', version],
    enabled: Boolean(groupId),
    queryFn: () =>
      listGroupMembers(groupId ?? '')
        .then((people) => people.map((person) => person.member))
        .catch(() => []),
  });
  return groupId ? data : null;
}
