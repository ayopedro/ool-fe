import { Loading } from '../../../common/components/Loading';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import '../../dashboard/pages/AdminContent.css';
import '../../dashboard/pages/AdminDashboard.css';
import '../../../common/newsletter/pages/Newsletter.css';
import '../../groups/pages/AdminGroups.css';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { DepartmentManager } from '../components/DepartmentManager';

export function AdminDepartments() {
  const { user, loading } = useAuth();
  const canCreate = hasAdminScope(user, 'departments:create');
  const canView = hasAdminScope(user, 'departments:view');
  const canEdit = hasAdminScope(user, 'departments:edit');
  const canArchive = hasAdminScope(user, 'departments:archive');
  const canDelete = hasAdminScope(user, 'departments:delete');
  const canManageMembers = hasAdminScope(user, 'departments:manage-members');
  const allowed = canCreate || canView || canEdit || canArchive || canDelete || canManageMembers;
  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Community"
        title="Departments"
        description="Manage departments, their leaders and their members."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {!loading && !allowed && (
        <p className="newsletter-feedback">A department management permission is required.</p>
      )}
      {!loading && allowed && user && (
        <DepartmentManager
          key={user.id}
          canCreate={canCreate}
          canView={canView}
          canEdit={canEdit}
          canArchive={canArchive}
          canDelete={canDelete}
          canManageMembers={canManageMembers}
        />
      )}
    </div>
  );
}
