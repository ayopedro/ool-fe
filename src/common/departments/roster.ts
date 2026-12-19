import { authenticatedRequest } from '../auth/session';

export type RosterAssignment = {
  date: string;
  role: string;
  memberId: string;
  name?: string;
};
export type Roster = {
  month: string;
  exists: boolean;
  roles: string[];
  dates: string[];
  notes: string | null;
  assignments: RosterAssignment[];
  updatedAt: string | null;
};

/** The department, group or house fellowship a rota belongs to. */
export type RosterTeam = { kind: 'departments' | 'groups' | 'fellowships'; id: string };

const path = (team: RosterTeam, month: string) =>
  `${team.kind}/${encodeURIComponent(team.id)}/rosters/${encodeURIComponent(month)}`;

export function getRoster(team: RosterTeam, month: string) {
  return authenticatedRequest<Roster>(path(team, month));
}

export function saveRoster(
  team: RosterTeam,
  month: string,
  body: {
    roles: string[];
    dates: string[];
    assignments: RosterAssignment[];
    notes: string | null;
    notify: boolean;
  },
) {
  return authenticatedRequest<Roster>(path(team, month), 'PUT', body);
}

export function deleteRoster(team: RosterTeam, month: string) {
  return authenticatedRequest<null>(path(team, month), 'DELETE');
}
