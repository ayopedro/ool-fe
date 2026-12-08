import type { AuthUser } from './api/auth';

export function isWorker(user: Pick<AuthUser, 'role' | 'roles'> | null): boolean {
  return user !== null && (user.roles ? user.roles.includes('worker') : user.role === 'worker');
}

export function isAdmin(
  user: Pick<AuthUser, 'role' | 'roles'> | null,
): user is Pick<AuthUser, 'role' | 'roles'> {
  return user !== null && (user.roles ? user.roles.includes('admin') : user.role === 'admin');
}

export function hasAdminScope(user: AuthUser | null, scope: string): boolean {
  return (
    user !== null && isAdmin(user) && (user.scopes.includes(scope) || user.isSuperAdmin === true)
  );
}
