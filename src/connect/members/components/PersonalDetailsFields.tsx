import { FormError } from '../../../common/components/FormError';
import type { ProfileFormState } from '../useProfileForm';

/** Name, contact details, gender and who can see them. */
export function PersonalDetailsFields({
  profile,
  email,
}: {
  profile: ProfileFormState;
  email: string;
}) {
  const { register } = profile.form;
  const { errors } = profile.form.formState;
  return (
    <>
      <p>
        Members can see your name and gender in the directory. You choose whether they also see your
        email and phone number.
      </p>
      <div className="profile-fields">
        <label>
          First name
          <input
            {...register('firstName')}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={errors.firstName ? 'profile-first-name-error' : undefined}
            maxLength={100}
            required
            autoComplete="given-name"
          />
          <FormError id="profile-first-name-error" message={errors.firstName?.message} />
        </label>
        <label>
          Last name
          <input
            {...register('lastName')}
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={errors.lastName ? 'profile-last-name-error' : undefined}
            maxLength={100}
            required
            autoComplete="family-name"
          />
          <FormError id="profile-last-name-error" message={errors.lastName?.message} />
        </label>
        <label>
          Email address
          <input value={email} readOnly />
        </label>
        <label>
          Phone number <span>(optional)</span>
          <input
            {...register('phone')}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={
              errors.phone ? 'profile-phone-hint profile-phone-error' : 'profile-phone-hint'
            }
            type="tel"
            inputMode="tel"
            maxLength={40}
            autoComplete="tel"
          />
          <span id="profile-phone-hint">
            Use a UK number or include the international country code.
          </span>
          <FormError id="profile-phone-error" message={errors.phone?.message} />
        </label>
        {profile.lockedGender && profile.savedMember ? (
          <div className="profile-fixed-field">
            <span>Gender</span>
            <strong>{profile.savedMember.gender === 'FEMALE' ? 'Female' : 'Male'}</strong>
            <small>Set. Contact an admin to correct it.</small>
          </div>
        ) : (
          <label>
            Gender
            <select
              {...register('gender')}
              aria-invalid={Boolean(errors.gender)}
              aria-describedby={errors.gender ? 'profile-gender-error' : undefined}
            >
              <option value="UNSPECIFIED" disabled>
                Choose…
              </option>
              <option value="FEMALE">Female</option>
              <option value="MALE">Male</option>
            </select>
            <FormError id="profile-gender-error" message={errors.gender?.message} />
          </label>
        )}
      </div>
      <label className="profile-option">
        <span>
          <strong>Show my email address to members</strong>
          <small>When off, only you and church admins can see it.</small>
        </span>
        <input {...register('emailVisible')} type="checkbox" />
      </label>
      <label className="profile-option">
        <span>
          <strong>Show my phone number to members</strong>
          <small>When off, only you and church admins can see it.</small>
        </span>
        <input {...register('phoneVisible')} type="checkbox" />
      </label>
      <button className="btn btn-small" type="submit" disabled={profile.busy}>
        {profile.busy ? 'Saving…' : 'Save details'}
      </button>
    </>
  );
}
