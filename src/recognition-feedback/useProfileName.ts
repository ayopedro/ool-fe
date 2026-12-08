import { useContext } from 'react';
import { AuthContext } from '../auth/useAuth';

/** The signed-in member's display name, or null for visitors. */
export function useProfileName() {
  const user = useContext(AuthContext)?.user;
  return user?.profile ? `${user.profile.firstName} ${user.profile.lastName}`.trim() : null;
}
