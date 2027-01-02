import { FormError } from '../../../common/components/FormError';
import { MemberSelect } from '../../../common/components/MemberSelect';
import type { Fellowship } from '../../../common/fellowships/api/types';
import { useFellowshipForm } from '../useFellowshipForm';
import { FellowshipMeetingFields } from './FellowshipMeetingFields';

export function CreateFellowshipForm({
  onCreated,
  onCancel,
  fellowship,
  address,
}: {
  onCreated: (fellowship: Fellowship) => void;
  onCancel?: () => void;
  fellowship?: Fellowship;
  address?: string | null;
}) {
  const form = useFellowshipForm({ fellowship, address, onCreated });
  const { register, errors, leader, setLeader, creating } = form;

  return (
    <form
      id="create-fellowship-form"
      className="cms-editor admin-modal-form fellowship-create-form"
      onSubmit={form.onSubmit}
      noValidate
    >
      <label>
        Fellowship name
        <input
          {...register('name')}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'fellowship-name-error' : undefined}
          required
          maxLength={200}
          placeholder="e.g. Portswood House Fellowship"
        />
        <FormError id="fellowship-name-error" message={errors.name?.message} />
      </label>
      <label>
        Area
        <input
          {...register('area')}
          aria-invalid={Boolean(errors.area)}
          aria-describedby={errors.area ? 'fellowship-area-error' : undefined}
          required
          maxLength={120}
          placeholder="Neighbourhood or town"
        />
        <FormError id="fellowship-area-error" message={errors.area?.message} />
      </label>
      <label>
        About this fellowship
        <textarea
          placeholder="e.g. A friendly group meeting midweek for Bible study and prayer"
          {...register('description')}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'fellowship-description-error' : undefined}
          rows={3}
          required
          maxLength={10000}
        />
        <FormError id="fellowship-description-error" message={errors.description?.message} />
      </label>
      <div className="fellowship-leader-field">
        <span id="fellowship-leader-label" className="fellowship-leader-label">
          Leader <span className="fellowship-field-hint">Optional</span>
        </span>
        <MemberSelect
          value={leader}
          onChange={setLeader}
          labelledBy="fellowship-leader-label"
          clearLabel="No leader"
          disabled={creating}
        />
        {fellowship && (
          <span className="fellowship-field-hint">
            Changing the leader does not remove the previous leader from the fellowship.
          </span>
        )}
      </div>
      <FellowshipMeetingFields form={form} />
      <div className="cms-actions">
        {onCancel && (
          <button className="btn btn-ghost btn-small" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button className="btn btn-small" type="submit" disabled={creating}>
          {creating ? 'Saving…' : fellowship ? 'Save changes' : 'Create fellowship'}
        </button>
      </div>
    </form>
  );
}
