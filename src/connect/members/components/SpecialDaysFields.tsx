import { BirthdayPicker } from '../../../common/components/BirthdayPicker';
import { FormError } from '../../../common/components/FormError';
import { AGE_BANDS } from '../../../common/members/birthday';
import type { ProfileFormState } from '../useProfileForm';

const lockedTitle = 'Set. Contact an admin to correct it.';

/** Birthday, wedding anniversary and whether to celebrate them on the feed. */
export function SpecialDaysFields({ profile }: { profile: ProfileFormState }) {
  const { register } = profile.form;
  const { errors } = profile.form.formState;
  const { lockedDates } = profile;
  return (
    <>
      <div className="profile-fields">
        <BirthdayPicker
          id="profile-birthday"
          label={
            <>
              Birthday <span>(optional)</span>
            </>
          }
          month={register('birthMonth')}
          day={register('birthDay')}
          error={errors.birthMonth?.message ?? errors.birthDay?.message}
        />
        <label>
          Age range <span>(optional)</span>
          <select
            {...register('ageBand')}
            aria-invalid={Boolean(errors.ageBand)}
            aria-describedby={errors.ageBand ? 'profile-age-error' : undefined}
          >
            <option value="">Prefer not to say</option>
            {AGE_BANDS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <FormError id="profile-age-error" message={errors.ageBand?.message} />
        </label>
        <label>
          Wedding date <span>(optional)</span>
          <input
            {...register('weddingDate', { disabled: lockedDates.weddingDate })}
            title={lockedDates.weddingDate ? lockedTitle : undefined}
            aria-invalid={Boolean(errors.weddingDate)}
            aria-describedby={errors.weddingDate ? 'profile-wedding-error' : undefined}
            type="date"
          />
          <FormError id="profile-wedding-error" message={errors.weddingDate?.message} />
        </label>
      </div>
      <p className="profile-hint">
        We never ask for your year of birth. Your age range is only used for anonymous statistics
        and other members never see it. Please check your wedding date: once set, contact an admin
        if you need a correction.
      </p>
      <label className="profile-option">
        <span>
          <strong>Celebrate my special days with the community</strong>
          <small>
            Members will see your birthday and wedding anniversary on the feed. Only the day and
            month are shown, never the year or your age.
          </small>
          <FormError
            id="profile-celebrations-error"
            message={errors.celebrationsVisible?.message}
          />
        </span>
        <input
          {...register('celebrationsVisible')}
          aria-invalid={Boolean(errors.celebrationsVisible)}
          aria-describedby={errors.celebrationsVisible ? 'profile-celebrations-error' : undefined}
          type="checkbox"
        />
      </label>
      <button className="btn btn-small" type="submit" disabled={profile.busy}>
        {profile.busy ? 'Saving…' : 'Save'}
      </button>
    </>
  );
}
