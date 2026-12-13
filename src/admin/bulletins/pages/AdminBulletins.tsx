import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Loading } from '../../../common/components/Loading';
import { BulletinManager } from '../components/BulletinManager';

export function AdminBulletins() {
  const { user, loading, error } = useAuth();
  const allowed = hasAdminScope(user, 'bulletins:write');
  return (
    <div className="admin-page admin-page-narrow bulletins-admin">
      <AdminPageHeader
        eyebrow="Content"
        title="Sunday bulletins"
        description="Upload, replace or delete Sunday bulletins. Each service can have its own. Bulletins are visible to everyone on the website."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && user && !allowed && (
        <p>
          An administrator account with the bulletins:write permission is required to upload
          bulletins.
        </p>
      )}
      {!loading && !error && allowed && <BulletinManager />}
    </div>
  );
}
