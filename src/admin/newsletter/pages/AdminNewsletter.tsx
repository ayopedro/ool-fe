import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Loading } from '../../../common/components/Loading';
import { NewsletterEditor } from '../components/NewsletterEditor';

export function AdminNewsletter() {
  const { user, loading, error: authError } = useAuth();
  const canSend = hasAdminScope(user, 'newsletter:send');

  return (
    <div className="admin-page admin-page-narrow newsletter-admin">
      <AdminPageHeader
        eyebrow="Communications"
        title="Newsletter"
        description="Write and publish a newsletter in the content editor, then review and send it to confirmed subscribers here. Publishing does not send an email."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {authError && (
        <p className="error" role="alert">
          {authError}
        </p>
      )}
      {!loading && !authError && user && !canSend && (
        <p className="newsletter-feedback">
          An administrator account with the newsletter:send permission is required to send
          newsletters.
        </p>
      )}
      {!loading && canSend && user && <NewsletterEditor key={user.id} userId={user.id} />}
    </div>
  );
}
