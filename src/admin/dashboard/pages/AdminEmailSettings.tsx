import {
  getEmailSettings,
  getNewsletterEmailSettings,
  saveEmailSettings,
  saveNewsletterEmailSettings,
} from '../../auth/emailSettings';
import '../../../common/newsletter/pages/Newsletter.css';
import './AdminEmailSettings.css';
import { AccessGate } from '../../../common/components/AccessGate';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { MemberEmailSettings } from '../components/MemberEmailSettings';
import { EmailSettingsForm } from '../components/EmailSettingsForm';
import { EmailSuppressions } from '../components/email/EmailSuppressions';

export function AdminEmailSettings() {
  return (
    <div className="admin-page admin-page-narrow">
      <AdminPageHeader
        eyebrow="Administration"
        title="Email settings"
        description="What members can get by email, and how authentication emails and newsletters are delivered."
      />
      <AccessGate
        scope="email-settings:manage"
        denied="An administrator account with the email-settings:manage permission is required to manage email settings."
      >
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
      </AccessGate>
    </div>
  );
}
