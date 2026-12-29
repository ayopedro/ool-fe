import { AccessGate } from '../../../common/components/AccessGate';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { BulletinManager } from '../components/BulletinManager';

export function AdminBulletins() {
  return (
    <div className="admin-page admin-page-narrow bulletins-admin">
      <AdminPageHeader
        eyebrow="Content"
        title="Sunday bulletins"
        description="Upload, replace or delete Sunday bulletins. Each service can have its own. Bulletins are visible to everyone on the website."
      />
      <AccessGate
        scope="bulletins:write"
        denied="An administrator account with the bulletins:write permission is required to upload bulletins."
      >
        <BulletinManager />
      </AccessGate>
    </div>
  );
}
