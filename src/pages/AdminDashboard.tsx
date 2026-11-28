import { useAuth } from '../auth/useAuth'
import { LiveAdminDirectory, LiveAdminOverview } from '../members/LiveAdminMembers'
import './AdminDashboard.css'

export function AdminOverview() {
  const { user } = useAuth()
  return <LiveAdminOverview key={user?.id ?? 'anonymous'} />
}

export function AdminMembers() {
  const { user } = useAuth()
  return <LiveAdminDirectory key={user?.id ?? 'anonymous'} />
}
