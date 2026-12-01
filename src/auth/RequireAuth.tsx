import type { ReactNode } from 'react'
import { Loading } from '../components/Loading'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'
import { isAdmin } from './permissions'

export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, loading, error } = useAuth()
  const location = useLocation()
  if (loading) return <main><Loading>Checking your session…</Loading></main>
  if (error) return <main><p role="alert">{error}</p></main>
  if (!user) return <Navigate to="/login" replace state={{ returnTo: location.pathname }} />
  if (admin && !isAdmin(user)) return <main><p role="alert">An administrator account is required to access this workspace.</p></main>
  return children
}
