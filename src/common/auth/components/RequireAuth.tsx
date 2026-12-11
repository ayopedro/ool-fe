import type { ReactNode } from 'react';
import { Loading } from '../../components/Loading';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../useAuth';
import { isAdmin } from '../permissions';
import { NoEntry } from '../../errors/pages/NoEntry';

export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, loading, error } = useAuth();
  const location = useLocation();
  if (loading)
    return (
      <main>
        <Loading>Checking your session…</Loading>
      </main>
    );
  if (error)
    return (
      <main>
        <p role="alert">{error}</p>
      </main>
    );
  if (!user) return <Navigate to="/login" replace state={{ returnTo: location.pathname }} />;
  const name = user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user.email;
  if (admin && !isAdmin(user)) return <NoEntry name={name} />;
  return children;
}
