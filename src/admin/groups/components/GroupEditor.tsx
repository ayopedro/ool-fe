import type { Group } from '../../../common/groups/api/groups';
import { FormError } from '../../../common/components/FormError';
import { ImageUpload } from '../../components/ImageUpload';
import { useGroupEditor } from '../useGroupEditor';
import { GroupAccessFields } from './GroupAccessFields';

export function GroupEditor({
  group,
  onCancel,
  onSaved,
}: {
  group: Group | null;
  onCancel: () => void;
  onSaved: (group: Group) => void;
}) {
  const editor = useGroupEditor(group, onSaved);
  const { form, image, busy } = editor;
  const { register, setValue } = form;
  const { errors } = form.formState;
  return (
    <form
      className="cms-editor newsletter-form admin-modal-form"
      onSubmit={editor.submit}
      noValidate
    >
      <label>
        Name
        <input
          placeholder="e.g. Young adults"
          {...register('name')}
          maxLength={200}
          required
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'group-name-error' : undefined}
        />
        <FormError id="group-name-error" message={errors.name?.message} />
      </label>
      <label>
        Tagline
        <input
          placeholder="e.g. Ages 18–30, Friday nights"
          {...register('tagline')}
          maxLength={500}
          required
          aria-invalid={Boolean(errors.tagline)}
          aria-describedby={errors.tagline ? 'group-tagline-error' : undefined}
        />
        <FormError id="group-tagline-error" message={errors.tagline?.message} />
      </label>
      <label>
        Description
        <textarea
          placeholder="What happens in this group, and who it’s for"
          {...register('description')}
          maxLength={10000}
          rows={4}
          required
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'group-description-error' : undefined}
        />
        <FormError id="group-description-error" message={errors.description?.message} />
      </label>
      <label>
        Leader (optional)
        <span className="small">
          The name shown on the group. To give someone access to run the group, make them its leader
          under Manage members.
        </span>
        <input
          placeholder="e.g. Deacon James Hart"
          {...register('leader')}
          maxLength={200}
          aria-invalid={Boolean(errors.leader)}
          aria-describedby={errors.leader ? 'group-leader-error' : undefined}
        />
        <FormError id="group-leader-error" message={errors.leader?.message} />
      </label>
      <label>
        Activities (optional)
        <textarea
          placeholder="e.g. Bible study, games nights and days out"
          {...register('activities')}
          maxLength={10000}
          rows={3}
          aria-invalid={Boolean(errors.activities)}
          aria-describedby={
            errors.activities
              ? 'group-activities-hint group-activities-error'
              : 'group-activities-hint'
          }
        />
        <span className="small" id="group-activities-hint">
          Enter one activity per line.
        </span>
        <FormError id="group-activities-error" message={errors.activities?.message} />
      </label>
      <label>
        Who is it for? (optional)
        <input
          placeholder="e.g. Ages 18–30"
          {...register('audience')}
          maxLength={500}
          aria-invalid={Boolean(errors.audience)}
          aria-describedby={errors.audience ? 'group-audience-error' : undefined}
        />
        <FormError id="group-audience-error" message={errors.audience?.message} />
      </label>
      <div>
        <ImageUpload
          label="Banner picture (optional)"
          folder="groups"
          value={image ?? ''}
          disabled={busy}
          hint="Shown on the group&rsquo;s card and page. Without one, the colour below is used."
          onChange={(url) => setValue('image', url, { shouldDirty: true, shouldValidate: true })}
        />
        <FormError id="group-image-error" message={errors.image?.message} />
      </div>
      <label>
        Hue (optional)
        <input
          placeholder="e.g. 270"
          {...register('hue')}
          maxLength={20}
          aria-invalid={Boolean(errors.hue)}
          aria-describedby={errors.hue ? 'group-hue-error' : undefined}
        />
        <FormError id="group-hue-error" message={errors.hue?.message} />
      </label>
      <GroupAccessFields editor={editor} />
      <div className="cms-actions">
        <button className="btn btn-small" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save group'}
        </button>
        <button className="admin-outline-button" type="button" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
