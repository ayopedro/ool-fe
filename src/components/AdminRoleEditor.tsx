import { useState } from 'react';
import { adminActions, adminModules, type AdminAction } from '../data/adminRoles';
import './AdminRoleEditor.css';

export function AdminRoleEditor({ onCancel }: { onCancel: () => void }) {
  const [name, setName] = useState('');
  const [permissions, setPermissions] = useState<Record<string, AdminAction[]>>({});

  function togglePermission(module: string, action: AdminAction) {
    setPermissions((current) => {
      const selected = current[module] ?? [];
      return {
        ...current,
        [module]: selected.includes(action)
          ? selected.filter((item) => item !== action)
          : [...selected, action],
      };
    });
  }

  return (
    <form className="admin-panel role-editor" onSubmit={(event) => event.preventDefault()}>
      <div className="role-editor-intro">
        <h2>Set up a role</h2>
        <p>Choose the modules and actions this role should have access to.</p>
        <p className="role-editor-notice">
          This is a preview. Roles cannot be saved or assigned until the backend is available.
        </p>
        <label>
          Role name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Prayer coordinator"
          />
        </label>
      </div>
      <div
        className="admin-table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Choose module permissions"
      >
        <table className="admin-table role-editor-table">
          <thead>
            <tr>
              <th scope="col">Module</th>
              {adminActions.map((action) => (
                <th scope="col" key={action}>
                  {action[0].toUpperCase() + action.slice(1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {adminModules.map((module) => (
              <tr key={module}>
                <th scope="row">{module}</th>
                {adminActions.map((action) => (
                  <td key={action}>
                    <input
                      type="checkbox"
                      aria-label={`${action} ${module}`}
                      checked={permissions[module]?.includes(action) ?? false}
                      onChange={() => togglePermission(module, action)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="role-editor-actions">
        <button className="btn btn-small" type="submit" disabled>
          Save role
        </button>
        <button className="btn btn-ghost btn-small" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
