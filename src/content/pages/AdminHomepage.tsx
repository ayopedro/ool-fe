import { Loading } from '../../components/Loading';
import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import './AdminHomepage.css';
import { HeroPhotoForm } from '../components/HeroPhotoForm';

export function AdminHomepage() {
  const { user, loading, error } = useAuth();
  const allowed = hasAdminScope(user, 'homepage:manage');
  return (
    <div className="admin-page admin-page-narrow homepage-settings">
      <AdminPageHeader
        eyebrow="CONTENT"
        title="Homepage"
        description="Choose the photo at the top of the public homepage."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && user && !allowed && (
        <p>
          An administrator account with the homepage:manage permission is required to change the
          homepage.
        </p>
      )}
      {!loading && !error && user && allowed && <HeroPhotoForm key={user.id} />}
    </div>
  );
}
