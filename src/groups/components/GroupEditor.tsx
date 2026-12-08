import { type Group, type GroupValues, groupFormSchema, saveGroup } from '../api/groups';
import { useConfirmation } from '../../components/useConfirmation';
import { empty, fields } from '../groupForm';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { applyServerErrors, formErrorMessage } from '../../auth/formErrors';
import { toast } from 'sonner';
import { FormError } from '../../components/FormError';
import { ImageUpload } from '../../components/ImageUpload';

export function GroupEditor({
  group,
  onCancel,
  onSaved,
}: {
  group: Group | null;
  onCancel: () => void;
  onSaved: (group: Group) => void;
}) {
  const confirm = useConfirmation();
  const defaults: GroupValues = group
    ? {
        name: group.name,
        tagline: group.tagline,
        description: group.description,
        leader: group.leader,
        activities: group.activities,
        image: group.image ?? '',
        audience: group.audience ?? '',
        hue: group.hue ?? '',
        access: group.access,
        allowRota: Boolean(group.allowRota),
        isPrivate: Boolean(group.isPrivate),
        gender: group.gender ?? '',
      }
    : empty;
  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError: setFieldError,
    formState: { errors },
  } = useForm<GroupValues>({
    resolver: zodResolver(groupFormSchema(group)),
    defaultValues: defaults,
  });
  const image = useWatch({ control, name: 'image' });
  const isPrivate = useWatch({ control, name: 'isPrivate' });
  const gender = useWatch({ control, name: 'gender' });
  // The switch for a men-only or women-only group; the choice shows when it's on.
  const [genderOnly, setGenderOnly] = useState(Boolean(defaults.gender));
  const [busy, setBusy] = useState(false);
  async function submit(values: GroupValues) {
    if (busy) return;
    if (genderOnly && !values.gender) {
      setFieldError('gender', { type: 'manual', message: 'Choose men or women.' });
      return;
    }
    if (!genderOnly) values = { ...values, gender: '' };
    if (
      group &&
      values.isPrivate &&
      !group.isPrivate &&
      !(await confirm({
        message:
          'Make this group private? It will be hidden from non-members and all pending join requests will be cancelled.',
        confirmLabel: 'Make private',
      }))
    )
      return;
    setBusy(true);
    try {
      onSaved(await saveGroup(values, group ?? undefined));
    } catch (failure) {
      applyServerErrors(failure, fields, setFieldError);
      toast.error(formErrorMessage(failure, 'The group could not be saved.', fields));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="cms-editor newsletter-form admin-modal-form"
      onSubmit={handleSubmit(submit)}
      noValidate
    >
      <label>
        Name
        <input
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
        Leader
        <span className="small">
          The name shown on the group. To give someone access to run the group, make them its leader
          under Manage members.
        </span>
        <input
          {...register('leader')}
          maxLength={200}
          required
          aria-invalid={Boolean(errors.leader)}
          aria-describedby={errors.leader ? 'group-leader-error' : undefined}
        />
        <FormError id="group-leader-error" message={errors.leader?.message} />
      </label>
      <label>
        Activities
        <textarea
          {...register('activities')}
          maxLength={10000}
          rows={3}
          required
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
          hint="Shown on the group’s card and page. Without one, the colour below is used."
          onChange={(url) => setValue('image', url, { shouldDirty: true, shouldValidate: true })}
        />
        <FormError id="group-image-error" message={errors.image?.message} />
      </div>
      <label>
        Hue (optional)
        <input
          {...register('hue')}
          maxLength={20}
          aria-invalid={Boolean(errors.hue)}
          aria-describedby={errors.hue ? 'group-hue-error' : undefined}
        />
        <FormError id="group-hue-error" message={errors.hue?.message} />
      </label>
      {!isPrivate && (
        <label>
          Membership
          <select
            {...register('access')}
            aria-invalid={Boolean(errors.access)}
            aria-describedby={errors.access ? 'group-access-error' : undefined}
          >
            {group?.access === '' && <option value="">Contact the church</option>}
            <option value="open">Open to join</option>
            <option value="closed">Requires approval</option>
            <option value="information-only">Information only</option>
          </select>
          <FormError id="group-access-error" message={errors.access?.message} />
        </label>
      )}
      <label className="cms-checkbox">
        <input type="checkbox" {...register('isPrivate')} />
        <span>
          Private group{' '}
          <span className="small">
            (hidden from non-members; only its leader or a group admin can add people. Pending
            requests will be cancelled.)
          </span>
        </span>
      </label>
      <label className="cms-checkbox">
        <input
          type="checkbox"
          checked={genderOnly}
          onChange={(event) => {
            setGenderOnly(event.target.checked);
            if (!event.target.checked) setValue('gender', '');
          }}
        />
        <span>
          Men only or women only{' '}
          <span className="small">
            (only members whose profile says so can join or ask to join; leaders and admins can
            still add anyone)
          </span>
        </span>
      </label>
      {genderOnly && (
        <fieldset
          className="group-gender"
          aria-describedby={errors.gender ? 'group-gender-error' : undefined}
        >
          <legend>Who can join</legend>
          <label>
            <input
              type="radio"
              value="MALE"
              checked={gender === 'MALE'}
              onChange={() =>
                setValue('gender', 'MALE', { shouldDirty: true, shouldValidate: true })
              }
            />{' '}
            Men
          </label>
          <label>
            <input
              type="radio"
              value="FEMALE"
              checked={gender === 'FEMALE'}
              onChange={() =>
                setValue('gender', 'FEMALE', { shouldDirty: true, shouldValidate: true })
              }
            />{' '}
            Women
          </label>
          <FormError id="group-gender-error" message={errors.gender?.message} />
        </fieldset>
      )}
      <label className="cms-checkbox">
        <input type="checkbox" {...register('allowRota')} />
        <span>
          Allow rota{' '}
          <span className="small">(lets the group plan a monthly rota of who serves when)</span>
        </span>
      </label>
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
