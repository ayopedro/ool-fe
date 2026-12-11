import { useAuth } from '../../../common/auth/useAuth';
import { LiveAdminDirectory } from '../../members/components/LiveAdminMembers';
import { AdminOverviewDashboard } from './AdminOverviewDashboard';
import './AdminDashboard.css';

export function AdminOverview() {
  const { user } = useAuth();
  return <AdminOverviewDashboard key={user?.id ?? 'anonymous'} />;
}

export function AdminMembers() {
  const { user } = useAuth();
  return <LiveAdminDirectory key={user?.id ?? 'anonymous'} />;
}
