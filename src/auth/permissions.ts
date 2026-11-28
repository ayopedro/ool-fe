import type { AuthUser } from './api'

export function hasAdminScope(user: AuthUser | null, scope: string): boolean {
  return user?.role === 'admin' && (user.scopes.includes(scope) || user.isSuperAdmin === true)
}
