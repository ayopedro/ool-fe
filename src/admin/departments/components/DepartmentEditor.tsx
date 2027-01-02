import type { Department } from '../../../common/departments/types';
import { useAuth } from '../../../common/auth/useAuth';
import { useState } from 'react';
import { departmentSchema } from '../create';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';
import { ImageUpload } from '../../components/ImageUpload';
import { useDepartmentMembers } from '../../../common/departments/queries';

export function DepartmentEditor({
  department,
  onClose,
  onSaved,
}: {
  department: Department;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { request } = useAuth();
  const [values, setValues] = useState({
    slug: department.slug,
    name: department.name,
    tagline: department.tagline,
    description: department.description,
    activities: department.activities.join('\n'),
    image: department.image ?? '',
    hue: department.hue ?? '',
    isPublic: department.isPublic,
  });
  // Only members can lead: the choice is from the department's own members.
  const detail = useDepartmentMembers(department.id);
  const members = detail.data?.members ?? null;
  const membersFailed = Boolean(detail.error);
  const [leaderId, setLeaderId] = useState(department.leaderMemberId ?? '');
  // Only send the leader when it changed, so other edits never clear a name-only leader.
  const leaderChanged = leaderId !== (department.leaderMemberId ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const parsed = departmentSchema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check the department details.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await request(`departments/${encodeURIComponent(department.id)}`, 'PATCH', {
        ...parsed.data,
        ...(leaderChanged ? { leaderMemberId: leaderId || null } : {}),
        activities: parsed.data.activities
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        image: parsed.data.image || null,
        hue: parsed.data.hue || null,
      });
      toast.success('Department saved.');
      onSaved();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not save the department.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="cms-editor newsletter-form admin-modal-form"
      onSubmit={(event) => {
        void save(event);
      }}
    >
      {(['name', 'slug', 'tagline', 'hue'] as const).map((field) => (
        <label key={field}>
          {{ name: 'Name', slug: 'Slug', tagline: 'Tagline', hue: 'Hue' }[field]}
          <input
            placeholder={
              {
                name: 'e.g. Media',
                slug: 'e.g. media',
                tagline: 'e.g. Sound, streaming and visuals for every service',
                hue: 'e.g. 270',
              }[field]
            }
            value={values[field]}
            required={['name', 'slug', 'tagline'].includes(field)}
            onChange={(event) => setValues({ ...values, [field]: event.target.value })}
          />
        </label>
      ))}
      <ImageUpload
        label="Banner picture (optional)"
        folder="departments"
        value={values.image}
        disabled={busy}
        hint="Shown on the department&rsquo;s card and page. Without one, the hue is used."
        onChange={(url) => setValues((current) => ({ ...current, image: url }))}
      />
      <div className="dept-leader-field">
        <label className="dept-leader-label" htmlFor={`leader-${department.id}`}>
          Leader
        </label>
        <select
          id={`leader-${department.id}`}
          value={leaderId}
          disabled={busy || !members}
          aria-describedby={`leader-hint-${department.id}`}
          onChange={(event) => setLeaderId(event.target.value)}
        >
          <option value="">
            {!department.leaderMemberId && department.leaderName
              ? `“${department.leaderName}” (not linked to a member)`
              : 'No leader'}
          </option>
          {department.leaderMemberId &&
            !members?.some((member) => member.id === department.leaderMemberId) && (
              <option value={department.leaderMemberId}>
                {department.leaderName || 'Current leader'}
              </option>
            )}
          {members?.map((member) => (
            <option key={member.id} value={member.id}>
              {member.firstName} {member.lastName}
            </option>
          ))}
        </select>
        <small id={`leader-hint-${department.id}`} className="dept-leader-hint">
          {membersFailed
            ? 'Members couldn’t be loaded, so the leader can’t be changed right now.'
            : members?.length === 0
              ? 'Add members to the department first, under Manage members; then choose one of them to lead it.'
              : 'Only members of the department can lead it. To choose someone else, add them under Manage members first. The leader can moderate its wall, add events, plan the rota and approve requests.'}
        </small>
      </div>
      <label>
        Description
        <textarea
          placeholder="What does this department do, and who is it for?"
          required
          value={values.description}
          onChange={(event) => setValues({ ...values, description: event.target.value })}
        />
      </label>
      <label>
        Activities (one per line)
        <textarea
          placeholder="e.g. Rehearsals on Thursdays, serving at every Sunday service"
          value={values.activities}
          onChange={(event) => setValues({ ...values, activities: event.target.value })}
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="cms-actions">
        <button className="btn btn-small" disabled={busy}>
          Save department
        </button>
        <button className="admin-outline-button" type="button" disabled={busy} onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}
