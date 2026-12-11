import { Globe } from 'lucide-react';
import { GroupCover } from '../../../common/groups/components/GroupCard';
import { Modal } from '../../../common/components/Modal';
import { useDepartmentCreate } from '../useDepartmentCreate';
import { DepartmentAboutFields } from './DepartmentAboutFields';
import { DepartmentLookFields } from './DepartmentLookFields';
import './DepartmentCreateModal.css';

type Props = { onClose: () => void; onCreated: () => void };

export function DepartmentCreateModal({ onClose, onCreated }: Props) {
  const create = useDepartmentCreate(onCreated);
  const { values, busy } = create;
  const preview = {
    id: 'preview',
    name: values.name?.trim() || 'Department name',
    tagline: values.tagline?.trim() || 'A short line about what you do',
    image: !create.imageFailed ? (values.image?.trim() ?? '') : '',
    hue: values.hue ?? '',
    access: '',
  };

  return (
    <Modal
      open
      size="large"
      title="Create a department"
      description="Set up a team people can serve in. You can change everything later."
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="submit"
            form="department-create-form"
            disabled={busy}
          >
            {busy ? 'Creating…' : 'Create department'}
          </button>
        </>
      }
    >
      <form id="department-create-form" className="dept-form" onSubmit={create.submit} noValidate>
        <div className="dept-preview" aria-hidden="true">
          <GroupCover group={preview} className="dept-preview-cover" />
          <div>
            <span className="dept-preview-label">Preview</span>
            <strong>{preview.name}</strong>
            <span>{preview.tagline}</span>
            <span className="dept-preview-meta">
              <Globe size={13} /> Public directory
            </span>
          </div>
        </div>

        <DepartmentAboutFields create={create} />

        <fieldset className="dept-section">
          <legend>Leadership</legend>
          {/* Only members can lead, and a new department has none yet. */}
          <p className="dept-hint">
            Choose a leader after you&rsquo;ve added members: open the department&rsquo;s Edit and
            pick one of them. The leader can moderate its wall, add events, plan the rota and
            approve requests.
          </p>
        </fieldset>

        <DepartmentLookFields create={create} />
      </form>
    </Modal>
  );
}
