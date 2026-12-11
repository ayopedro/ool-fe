import { useAuth } from '../../../common/auth/useAuth';
import { LiveProfile } from '../components/LiveProfile';
import './ProfileSetup.css';

export function ProfileSetup() {
  const { user } = useAuth();
  return <LiveProfile key={user?.id ?? 'anonymous'} />;
}
