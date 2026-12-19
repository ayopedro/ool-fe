import { Heart } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useSpouse } from '../../../common/spouse/api';
import { ProfileSection } from '../../members/components/ProfileSection';
import { SpouseSection } from './SpouseSection';

/** The Spouse card on the profile page. It opens itself when someone is waiting for an answer. */
export function SpousePanel() {
  const { hash } = useLocation();
  const spouse = useSpouse();
  const waiting = spouse.data?.received.length ?? 0;
  const partner = spouse.data?.spouse?.name;
  return (
    <ProfileSection
      icon={Heart}
      title="Spouse"
      summary={
        waiting
          ? 'Someone is waiting for you to confirm'
          : partner
            ? `Married to ${partner}`
            : 'Link your marriage to your spouse’s profile'
      }
      defaultOpen={hash === '#spouse' || waiting > 0}
    >
      <SpouseSection />
    </ProfileSection>
  );
}
