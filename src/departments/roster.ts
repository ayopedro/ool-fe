import { authenticatedRequest } from '../auth/session'

export type RosterAssignment = { date: string; role: string; memberId: string; name?: string }
export type Roster = {
  month: string
  exists: boolean
  roles: string[]
  dates: string[]
  notes: string | null
  assignments: RosterAssignment[]
  updatedAt: string | null
}

const path = (departmentId: string, month: string) => `departments/${encodeURIComponent(departmentId)}/rosters/${encodeURIComponent(month)}`

export function getRoster(departmentId: string, month: string) {
  return authenticatedRequest<Roster>(path(departmentId, month))
}

export function saveRoster(departmentId: string, month: string, body: { roles: string[]; dates: string[]; assignments: RosterAssignment[]; notes: string | null; notify: boolean }) {
  return authenticatedRequest<Roster>(path(departmentId, month), 'PUT', body)
}

export function deleteRoster(departmentId: string, month: string) {
  return authenticatedRequest<null>(path(departmentId, month), 'DELETE')
}
