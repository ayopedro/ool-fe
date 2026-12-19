import { authenticatedRequest } from '../auth/session';

/** What a leader can hand a member of their team. House fellowships have no events. */
export type TeamPermission = 'EVENTS' | 'ROTA' | 'REQUESTS' | 'WALL';
export type HelperTeamKind = 'departments' | 'groups' | 'fellowships';

export type TeamHelper = {
  memberId: string;
  firstName: string;
  lastName: string;
  permissions: TeamPermission[];
};
export type TeamHelpers = { available: TeamPermission[]; members: TeamHelper[] };

/** How each permission reads to a leader. */
export const PERMISSION_LABELS: Record<TeamPermission, { label: string; hint: string }> = {
  EVENTS: { label: 'Events', hint: 'Add, change and cancel events' },
  ROTA: { label: 'Rota', hint: 'Plan the rota and tell people their turns' },
  REQUESTS: { label: 'Join requests', hint: 'Approve or decline people asking to join' },
  WALL: { label: 'Wall', hint: 'Remove other people’s posts' },
};

/** Whether a team access answer includes a permission the leader handed out. */
export const hasPermission = (
  access: { permissions?: TeamPermission[] } | null | undefined,
  permission: TeamPermission,
) => Boolean(access?.permissions?.includes(permission));

const path = (kind: HelperTeamKind, id: string) => `${kind}/${encodeURIComponent(id)}/helpers`;

export function getTeamHelpers(kind: HelperTeamKind, id: string) {
  return authenticatedRequest<TeamHelpers>(path(kind, id));
}

export function setTeamHelper(
  kind: HelperTeamKind,
  id: string,
  memberId: string,
  permissions: TeamPermission[],
) {
  return authenticatedRequest<{ memberId: string; permissions: TeamPermission[] }>(
    `${path(kind, id)}/${encodeURIComponent(memberId)}`,
    'PUT',
    { permissions },
  );
}
