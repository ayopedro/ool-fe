import { Fragment, type ReactNode } from 'react';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { Loading } from './Loading';

/**
 * Shows `children` to someone with the admin `scope`, once their account has
 * loaded; otherwise why they can't see it. Children are mounted afresh for
 * each account, so nothing carries over when someone else signs in.
 */
export function AccessGate({
  scope,
  denied,
  children,
}: {
  scope: string;
  /** What they'd need, e.g. "The bulletins:write permission is required." */
  denied: ReactNode;
  children: ReactNode;
}) {
  const { user, loading, error } = useAuth();
  if (loading) return <Loading>Checking your access…</Loading>;
  if (error)
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  if (!user || !hasAdminScope(user, scope)) return <p role="alert">{denied}</p>;
  return <Fragment key={user.id}>{children}</Fragment>;
}
