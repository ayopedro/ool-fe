import type { AuthUser } from './api'
import { hasAdminScope } from './permissions'

// These checks mirror the destination's access requirements, not authorization.
export function canSeeAdminLink(path: string, user: AuthUser | null): boolean {
  switch (path) {
    case '/admin':
    case '/admin/members':
      return hasAdminScope(user, 'member:read') || hasAdminScope(user, 'member:manage')
    case '/admin/fellowship-manual':
    case '/admin/sunday-school/manual':
      return hasAdminScope(user, 'manuals:manage')
    case '/admin/newsletter':
      return hasAdminScope(user, 'newsletter:send')
    case '/admin/testimonies':
      return hasAdminScope(user, 'testimonies:moderate')
    case '/admin/events':
      return hasAdminScope(user, 'events:write')
    case '/admin/departments':
      return hasAdminScope(user, 'departments:create')
    case '/admin/groups':
      return hasAdminScope(user, 'groups:write') || hasAdminScope(user, 'groups:members:read') || hasAdminScope(user, 'groups:members:write')
    case '/admin/announcements':
      return hasAdminScope(user, 'announcements:write')
    case '/admin/email-settings':
      return hasAdminScope(user, 'email-settings:manage')
    default:
      return true
  }
}
