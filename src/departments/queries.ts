import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';
import { useLoad } from '../hooks/useLoad';
import { listGroupMembers } from '../groups/api/groups';
import type { Department } from './types';
import { getDepartmentDetail } from './wall';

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

/** A department's details and members. Null while loading or if they could not be loaded: the wall still works without them. */
export function useDepartmentDetail(ref: string, enabled: boolean) {
  const { data = null } = useQuery({
    queryKey: ['departments', ref, 'detail'],
    enabled,
    queryFn: () => getDepartmentDetail(ref).catch(() => null),
  });
  return data;
}

/** Departments for the admin list, either the active ones or the archived ones. */
export function useAdminDepartments(archived: boolean) {
  const { request } = useAuth();
  return useLoad(
    ['departments', 'admin', { archived }],
    () => request<Department[]>(archived ? 'departments?archived=true' : 'departments'),
    'Could not load departments.',
  );
}
