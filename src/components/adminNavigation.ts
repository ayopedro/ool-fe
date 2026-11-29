import { ClipboardList, LayoutDashboard, Settings, ShieldCheck, Users, UsersRound } from 'lucide-react'
import type { AuthUser } from '../auth/api'
import { canSeeAdminLink } from '../auth/navigationAccess'

export const workspaceLinks = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/members', label: 'Members', icon: Users },
  { to: '/admin/groups', label: 'Groups', icon: UsersRound },
  { to: '/admin/departments', label: 'Departments', icon: UsersRound },
  { to: '/admin/access', label: 'Access and roles', icon: ShieldCheck },
  { to: '/admin/audit', label: 'Audit log', icon: ClipboardList },
  { to: '/admin/email-settings', label: 'Email settings', icon: Settings },
]

export const moduleLinks = [
  { to: '/admin/bulletins', label: 'Sunday bulletins' },
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/livestream', label: 'Livestream' },
  { to: '/admin/sunday-school/manual', label: 'Sunday school manual' },
  { to: '/admin/fellowship-manual', label: 'Fellowship manual' },
  { to: '/admin/announcements', label: 'Announcements' },
  { to: '/admin/newsletter', label: 'Newsletter' },
  { to: '/admin/testimonies', label: 'Testimonies' },
]

export function adminLandingPath(user: AuthUser | null): string | undefined {
  return [...workspaceLinks, ...moduleLinks].find((link) => canSeeAdminLink(link.to, user))?.to
}
