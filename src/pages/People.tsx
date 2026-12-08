import { useAuth } from '../auth/useAuth';
import { LivePeople } from '../members/LivePeople';
import './MemberWall.css';
import './PersonWall.css';

export function People() {
  const { user } = useAuth();
  return <LivePeople key={user?.id ?? 'anonymous'} />;
}
