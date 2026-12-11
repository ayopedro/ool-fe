import { Modal } from '../../../common/components/Modal';
import type { Scope } from '../scopes';
import type { Profile } from '../types';
import { useRoleEditor } from '../useRoleEditor';
import { PermissionPicker } from './PermissionPicker';

export function RoleEditorModal({
  profile,
  scopes,
  onClose,
  onSaved,
}: {
  profile: Profile | null;
  scopes: Scope[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const editor = useRoleEditor(profile, scopes, onSaved);
  const { name, setName, description, setDescription, busy, effective, save } = editor;

  return (
    <Modal
      open
      size="large"
      title={profile ? `Edit ${profile.name}` : 'New role'}
      description="Name the role and choose what people with it can do."
      onClose={onClose}
      footer={
        <>
          <span className="access-footer-note">
            {effective.size} permission{effective.size === 1 ? '' : 's'} selected
          </span>
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="submit"
            form="access-role-form"
            disabled={busy || !name.trim()}
          >
            {busy ? 'Saving…' : profile ? 'Save changes' : 'Create role'}
          </button>
        </>
      }
    >
      <form
        id="access-role-form"
        className="access-form"
        onSubmit={(event) => {
          void save(event);
        }}
      >
        <div className="access-form-row">
          <label>
            Role name
            <input
              required
              maxLength={100}
              value={name}
              placeholder="e.g. Content editor"
              onChange={(event) => setName(event.target.value)}
              autoFocus
            />
          </label>
          <label>
            Description <span className="access-optional">Optional</span>
            <textarea
              maxLength={500}
              rows={2}
              value={description}
              placeholder="What is this role for?"
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
        </div>
        <PermissionPicker scopes={scopes} editor={editor} />
      </form>
    </Modal>
  );
}
