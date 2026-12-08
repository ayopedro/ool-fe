import { useAuth } from '../auth/useAuth';
import { LiveProfile } from '../members/LiveProfile';
import './ProfileSetup.css';

export function ProfileSetup() {
  const { user } = useAuth();
  return <LiveProfile key={user?.id ?? 'anonymous'} />;
}
