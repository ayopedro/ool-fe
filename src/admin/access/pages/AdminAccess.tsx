import { Loading } from '../../../common/components/Loading';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import '../../dashboard/pages/AdminDashboard.css';
import './AdminAccess.css';
import { AccessHeading } from '../components/AccessHeading';
import { AccessManager } from '../components/AccessManager';

export function AdminAccess() {
  const { user, loading } = useAuth();
  const canRead = hasAdminScope(user, 'access:read');
  const canManage = hasAdminScope(user, 'access:manage');
  const canDelete = hasAdminScope(user, 'access:delete');
  if (loading || !canRead)
    return (
      <div className="admin-page access-page">
        <AccessHeading />
        {loading ? (
          <Loading>Checking your access…</Loading>
        ) : (
          <p className="access-notice" role="alert">
            The access:read permission is required to view profiles and assignments.
          </p>
        )}
      </div>
    );
  return <AccessManager canManage={canManage} canDelete={canDelete} />;
}
