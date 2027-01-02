import { useAuth } from '../../../common/auth/useAuth';
import { LiveProfile } from '../components/LiveProfile';
import { ProfileSettings } from '../components/ProfileSettings';
import './ProfileSetup.css';

export function ProfileSetup() {
  const { user } = useAuth();
  return <LiveProfile key={user?.id ?? 'anonymous'} />;
}

export function ProfileSettingsPage() {
  const { user } = useAuth();
  return <ProfileSettings key={user?.id ?? 'anonymous'} />;
}
