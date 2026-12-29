import { AccessGate } from '../../../common/components/AccessGate';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import './AdminHomepage.css';
import { HeroPhotoForm } from '../components/HeroPhotoForm';

export function AdminHomepage() {
  return (
    <div className="admin-page admin-page-narrow homepage-settings">
      <AdminPageHeader
        eyebrow="Content"
        title="Homepage"
        description="Choose the photo at the top of the public homepage."
      />
      <AccessGate
        scope="homepage:manage"
        denied="An administrator account with the homepage:manage permission is required to change the homepage."
      >
        <HeroPhotoForm />
      </AccessGate>
    </div>
  );
}
