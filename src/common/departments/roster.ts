import { authenticatedRequest } from '../auth/session';

export type RosterAssignment = {
  date: string;
  role: string;
  memberId: string;
  name?: string;
};
export type Roster = {
  /** A month (YYYY-MM), or a span of months (YYYY-MM..YYYY-MM). */
  month: string;
  exists: boolean;
  /** The months it covers, and which already had a rota. */
  months?: { month: string; exists: boolean }[];
  roles: string[];
  dates: string[];
  notes: string | null;
  assignments: RosterAssignment[];
  updatedAt: string | null;
};

/** The department, group or house fellowship a rota belongs to. */
export type RosterTeam = { kind: 'departments' | 'groups' | 'fellowships'; id: string };

/** The API's name for a run of months: "2027-03", or "2027-03..2027-05". */
export function rotaSpan(months: string[]) {
  const first = months[0];
  const last = months[months.length - 1];
  return first === last ? first : `${first}..${last}`;
}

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
