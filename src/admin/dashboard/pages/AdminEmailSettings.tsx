import { Loading } from '../../../common/components/Loading';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import {
  getEmailSettings,
  getNewsletterEmailSettings,
  saveEmailSettings,
  saveNewsletterEmailSettings,
} from '../../auth/emailSettings';
import '../../../common/newsletter/pages/Newsletter.css';
import './AdminEmailSettings.css';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { MemberEmailSettings } from '../components/MemberEmailSettings';
import { EmailSettingsForm } from '../components/EmailSettingsForm';
import { EmailSuppressions } from '../components/email/EmailSuppressions';

export function AdminEmailSettings() {
  const { user, loading, error } = useAuth();
  const allowed = hasAdminScope(user, 'email-settings:manage');
  return (
    <div className="admin-page admin-page-narrow">
      <AdminPageHeader
        eyebrow="Administration"
        title="Email settings"
        description="What members can get by email, and how authentication emails and newsletters are delivered."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && user && !allowed && (
        <p className="newsletter-feedback">
          An administrator account with the email-settings:manage permission is required to manage
          email settings.
        </p>
      )}
      {!loading && !error && user && allowed && (
        <div key={user.id}>
          <MemberEmailSettings />
          <EmailSettingsForm
            id="auth"
            title="Authentication emails"
            description="Verification and password recovery emails."
            load={getEmailSettings}
            save={saveEmailSettings}
          />
          <EmailSettingsForm
            id="newsletter"
            title="Newsletters"
            description="Newsletter campaigns and subscription emails."
            load={getNewsletterEmailSettings}
            save={saveNewsletterEmailSettings}
          />
          <EmailSuppressions />
        </div>
      )}
    </div>
  );
}
