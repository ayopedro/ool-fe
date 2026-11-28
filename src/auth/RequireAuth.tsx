import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'

export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, loading, error } = useAuth()
  const location = useLocation()
  if (loading) return <main><p role="status">Checking your session…</p></main>
  if (error) return <main><p role="alert">{error}</p></main>
  if (!user) return <Navigate to="/login" replace state={{ returnTo: location.pathname }} />
  if (admin && user.role !== 'admin') return <main><p role="alert">An administrator account is required to access this workspace.</p></main>
  return children
}
