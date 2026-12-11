import { useAuth } from '../../../common/auth/useAuth';
import { LiveAnnouncements } from '../../announcements/components/LiveAnnouncements';
import { LiveEvents } from '../../calendar/components/LiveEvents';
import './AdminDashboard.css';
import './AdminContent.css';

export function AdminEvents() {
  return <LiveEvents />;
}

export function AdminAnnouncements() {
  const { user } = useAuth();
  return <LiveAnnouncements key={user?.id ?? 'anonymous'} />;
}
