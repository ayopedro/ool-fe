import { Ban, Bell, KeyRound, Trash2 } from 'lucide-react';
import { NotificationPreferences } from '../../notifications/components/NotificationPreferences';
import { BlockedPeople } from '../../safety/components/Blocking';
import { ChangePassword } from './ChangePassword';
import { DeleteAccount } from './DeleteAccount';
import { ProfileSection } from './ProfileSection';

/** Password, notifications, blocking and deleting the account. */
export function AccountSettings({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  return (
    <>
      <ProfileSection icon={KeyRound} title="Password & security" summary="Change your password">
        <ChangePassword />
      </ProfileSection>
      <ProfileSection
        icon={Bell}
        title="Notifications"
        summary="Choose what you&rsquo;re told about"
      >
        <NotificationPreferences />
      </ProfileSection>
      <ProfileSection
        icon={Ban}
        title="Blocked people"
        summary="People whose posts you don&rsquo;t see"
      >
        <BlockedPeople />
      </ProfileSection>
      <ProfileSection
        icon={Trash2}
        title="Delete account"
        summary="Permanently remove your account"
      >
        {isSuperAdmin ? <p>The account owner cannot delete their account.</p> : <DeleteAccount />}
      </ProfileSection>
    </>
  );
}
