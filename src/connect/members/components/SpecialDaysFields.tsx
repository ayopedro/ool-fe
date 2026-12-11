import { FormError } from '../../../common/components/FormError';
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
        <label>
          Date of birth <span>(optional)</span>
          <input
            {...register('dateOfBirth', { disabled: lockedDates.dateOfBirth })}
            title={lockedDates.dateOfBirth ? lockedTitle : undefined}
            aria-invalid={Boolean(errors.dateOfBirth)}
            aria-describedby={errors.dateOfBirth ? 'profile-birth-error' : undefined}
            type="date"
          />
          <FormError id="profile-birth-error" message={errors.dateOfBirth?.message} />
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
        Please check these dates before saving. Once set, contact an admin if you need a correction.
      </p>
      <p className="profile-hint">
        Your date of birth is private. The church uses it for birthday celebrations (if you share
        them below) and anonymous age statistics, never to show your age to other members.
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
