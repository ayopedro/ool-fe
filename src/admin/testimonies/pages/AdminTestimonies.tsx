import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Loading } from '../../../common/components/Loading';
import { TestimonyReview } from '../components/TestimonyReview';

export function AdminTestimonies() {
  const { user, loading, error } = useAuth();
  const allowed = hasAdminScope(user, 'testimonies:moderate');
  return (
    <div className="admin-page testimony-workspace">
      <AdminPageHeader
        eyebrow="Communications"
        title="Testimonies"
        description="Review member stories before they are published. Rejected stories are not published."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : error ? (
        <p className="testimony-error" role="alert">
          {error}
        </p>
      ) : !user || !allowed ? (
        <p>Administrator access and the testimonies:moderate permission are required.</p>
      ) : (
        <TestimonyReview key={user.id} />
      )}
    </div>
  );
}
