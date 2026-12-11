import { Loading } from '../../../common/components/Loading';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import '../../dashboard/pages/AdminContent.css';
import '../../dashboard/pages/AdminDashboard.css';
import '../../../common/newsletter/pages/Newsletter.css';
import './AdminGroups.css';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { GroupManager } from '../components/GroupManager';

export function AdminGroups() {
  const { user, loading } = useAuth();
  const canWrite = hasAdminScope(user, 'groups:write');
  const canDelete = hasAdminScope(user, 'groups:delete');
  const canReadMembers = hasAdminScope(user, 'groups:members:read');
  const canWriteMembers = hasAdminScope(user, 'groups:members:write');
  const allowed = canWrite || canDelete || canReadMembers || canWriteMembers;
  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="COMMUNITY"
        title="Groups"
        description="Manage the groups in the church directory and their members."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {!loading && !allowed && (
        <p className="newsletter-feedback">
          An administrator account with a group management permission is required.
        </p>
      )}
      {!loading && allowed && user && (
        <GroupManager
          key={user.id}
          canWrite={canWrite}
          canDelete={canDelete}
          canReadMembers={canReadMembers}
          canWriteMembers={canWriteMembers}
        />
      )}
    </div>
  );
}
