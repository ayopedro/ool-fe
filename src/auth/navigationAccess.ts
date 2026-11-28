import type { AuthUser } from './api'
import { communityApiEnabled } from '../content/community'

// These checks mirror the destination's access requirements, not authorization.
export function canSeeAdminLink(path: string, user: AuthUser | null): boolean {
  switch (path) {
    case '/admin':
    case '/admin/members':
      return user?.role === 'admin' && user.scopes.some((scope) => scope === 'member:read' || scope === 'member:manage')
    case '/admin/fellowship-manual':
    case '/admin/sunday-school/manual':
      return user?.role === 'admin' && user.scopes.includes('manuals:manage')
    case '/admin/newsletter':
      return user?.role === 'admin' && user.scopes.includes('newsletter:send')
    case '/admin/events':
      return communityApiEnabled && user?.role === 'admin' && user.scopes.includes('events:write')
    case '/admin/announcements':
      return communityApiEnabled && user?.role === 'admin' && user.scopes.includes('announcements:write')
    default:
      return true
  }
}
