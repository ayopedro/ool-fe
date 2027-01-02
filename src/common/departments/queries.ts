import type { RosterTeam } from './roster';
import { getRoster } from './roster';
import { PAGE_SIZE } from '../components/pageSize';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';
import { useLoad } from '../hooks/useLoad';
import { listGroupMembers } from '../groups/api/groups';
import type { Department, DepartmentMember } from './types';
import { getDepartmentDetail, getWallAccess } from './wall';

type JoinRequest = {
  createdAt: string;
  member: { id: string; firstName: string; lastName: string };
};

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

/** A department's members, from its details. */
export function useDepartmentMembers(departmentId: string) {
  const { request } = useAuth();
  return useLoad(
    ['departments', departmentId, 'detail'],
    () =>
      request<{ members: DepartmentMember[] }>(`departments/${encodeURIComponent(departmentId)}`),
    'Could not load members.',
  );
}

/** One page of members matching a search; nothing is fetched until there is a search. */
export function useMemberSearchPage(search: string | null, page: number) {
  const { request } = useAuth();
  return useLoad(
    ['members', 'search', search, page],
    () =>
      request<{ data: { id: string; name: string }[]; totalPages: number }>(
        `members?${new URLSearchParams({ search: search ?? '', page: String(page), pageSize: String(PAGE_SIZE) })}`,
      ),
    'Could not search members.',
    { enabled: search !== null },
  );
}

export function useJoinRequests(
  kind: 'departments' | 'groups',
  departmentId: string,
  enabled = true,
) {
  const { request } = useAuth();
  return useLoad(
    [kind, departmentId, 'requests'],
    () => request<JoinRequest[]>(`${kind}/${encodeURIComponent(departmentId)}/requests`),
    'Could not load requests.',
    { enabled: enabled && Boolean(departmentId) },
  );
}

export function useRoster(kind: RosterTeam['kind'], id: string, month: string) {
  return useLoad(
    ['roster', kind, id, month],
    () => getRoster({ kind, id }, month),
    'The rota could not be loaded.',
  );
}

/** Whether the signed-in member can see a department's wall. */
export function useDepartmentWallAccess(slug: string, userId: string | undefined) {
  return useQuery({
    queryKey: ['wall-access', 'departments', slug, userId],
    enabled: Boolean(userId),
    // No access (or no answer) shows the public description instead.
    queryFn: () => getWallAccess({ kind: 'departments', ref: slug }).catch(() => null),
  });
}
