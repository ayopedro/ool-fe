import { AccessGate } from '../../../common/components/AccessGate';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { NewMembersBoard } from '../components/NewMembersBoard';

/** The follow-up team's list of new members and first-time visitors. */
export function AdminNewMembers() {
  return (
    <div className="admin-page new-members">
      <AdminPageHeader
        eyebrow="Pastoral care"
        title="New members"
        description="First-time visitors and new members to welcome and follow up. Keep notes, mark progress and invite those who ask to Oasis Connect."
      />
      <AccessGate
        scope="newcomers:manage"
        denied="The “Follow up new members” permission is required."
      >
        <NewMembersBoard />
      </AccessGate>
    </div>
  );
}
