import { useAuth } from '../../../common/auth/useAuth';
import { LivePeople } from '../components/LivePeople';
import './MemberWall.css';
import './PersonWall.css';

export function People() {
  const { user } = useAuth();
  return <LivePeople key={user?.id ?? 'anonymous'} />;
}
