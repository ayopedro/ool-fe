import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Loading } from '../../../common/components/Loading';
import { NewMembersBoard } from '../components/NewMembersBoard';

/** The follow-up team's list of new members and first-time visitors. */
export function AdminNewMembers() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'newcomers:manage');

  return (
    <div className="admin-page new-members">
      <AdminPageHeader
        eyebrow="Pastoral care"
        title="New members"
        description="First-time visitors and new members to welcome and follow up. Keep notes, mark progress and invite those who ask to Oasis Connect."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : !allowed ? (
        <p className="newsletter-feedback">The “Follow up new members” permission is required.</p>
      ) : (
        <NewMembersBoard />
      )}
    </div>
  );
}
