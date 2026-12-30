import { FormError } from '../../../common/components/FormError';
import type { GroupEditorState } from '../useGroupEditor';

/** Who can join: membership, privacy, men or women only, and the rota. */
export function GroupAccessFields({ editor }: { editor: GroupEditorState }) {
  const { form, group, isPrivate, gender, genderOnly } = editor;
  const { register, setValue, watch } = form;
  // An information-only group has no members, so nothing to plan a rota for.
  const informationOnly = !isPrivate && watch('access') === 'information-only';
  const { errors } = form.formState;
  const choose = (value: 'MALE' | 'FEMALE') =>
    setValue('gender', value, { shouldDirty: true, shouldValidate: true });
  return (
    <>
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
            editor.setGenderOnly(event.target.checked);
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
              onChange={() => choose('MALE')}
            />{' '}
            Men
          </label>
          <label>
            <input
              type="radio"
              value="FEMALE"
              checked={gender === 'FEMALE'}
              onChange={() => choose('FEMALE')}
            />{' '}
            Women
          </label>
          <FormError id="group-gender-error" message={errors.gender?.message} />
        </fieldset>
      )}
      {!informationOnly && (
        <label className="cms-checkbox">
          <input type="checkbox" {...register('allowRota')} />
          <span>
            Allow rota{' '}
            <span className="small">(lets the group plan a monthly rota of who serves when)</span>
          </span>
        </label>
      )}
    </>
  );
}
