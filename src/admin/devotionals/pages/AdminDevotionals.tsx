import { AccessGate } from '../../../common/components/AccessGate';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { DevotionalImportForm } from '../components/DevotionalImportForm';
import { StoredDevotionals } from '../components/StoredDevotionals';
import '../components/AdminDevotionals.css';

export function AdminDevotionals() {
  return (
    <div className="admin-page admin-page-narrow devotionals-admin">
      <AdminPageHeader
        eyebrow="Content"
        title="Devotionals"
        description="Import a year of Open Heavens devotionals. Each one appears on the website on its day."
      />
      <AccessGate
        scope="devotionals:manage"
        denied="An administrator account with the devotionals:manage permission is required to import devotionals."
      >
        <DevotionalImportForm />
        <StoredDevotionals />
      </AccessGate>
    </div>
  );
}
