import type { ChangeEvent } from 'react';
import { FormError } from '../../../common/components/FormError';
import type { ProfileFormState } from '../useProfileForm';
import { MEMBER_TITLES } from '../../../common/members/titles';

/** Name, contact details, gender and who can see them. */
export function PersonalDetailsFields({
  profile,
  email,
}: {
  profile: ProfileFormState;
  email: string;
}) {
  const { register, setValue, watch } = profile.form;
  const hasTitle = Boolean(watch('title'));
  const bioLength = (watch('bio') ?? '').length;
  const { errors } = profile.form.formState;
  return (
    <>
      <p>
        Members can see your name and gender in the directory. Your email and phone number stay
        hidden unless you choose to show them.
      </p>
      <div className="profile-fields">
        <label>
          Title (optional)
          <select
            {...register('title', {
              // Being addressed by a title needs one.
              onChange: (event: ChangeEvent<HTMLSelectElement>) => {
                if (!event.target.value) setValue('addressByTitle', false);
              },
            })}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'profile-title-error' : undefined}
            autoComplete="honorific-prefix"
          >
            <option value="">No title</option>
            {MEMBER_TITLES.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
          <FormError id="profile-title-error" message={errors.title?.message} />
        </label>
        <label>
          First name
          <input
            placeholder="e.g. Mary"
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
            placeholder="e.g. Hart"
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
          Phone number (optional)
          <input
            placeholder="e.g. 07700 900123"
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
        <label>
          Occupation (optional)
          <input
            {...register('occupation')}
            aria-invalid={Boolean(errors.occupation)}
            aria-describedby={
              errors.occupation
                ? 'profile-occupation-hint profile-occupation-error'
                : 'profile-occupation-hint'
            }
            maxLength={80}
            autoComplete="organization-title"
            placeholder="Such as Nurse or Student"
          />
          <span id="profile-occupation-hint">Shown under your name if you choose below.</span>
          <FormError id="profile-occupation-error" message={errors.occupation?.message} />
        </label>
        {profile.lockedGender && profile.savedMember ? (
          <div className="profile-fixed-field">
            <span>Gender</span>
            <strong>{profile.savedMember.gender === 'FEMALE' ? 'Female' : 'Male'}</strong>
            <small>Contact an admin to correct it.</small>
          </div>
        ) : (
          <label>
            Gender
            <select
              {...register('gender')}
              aria-invalid={Boolean(errors.gender)}
              aria-describedby={errors.gender ? 'profile-gender-error' : undefined}
            >
              <option value="FEMALE">Female</option>
              <option value="MALE">Male</option>
              <option value="UNSPECIFIED">Prefer not to say</option>
            </select>
            <FormError id="profile-gender-error" message={errors.gender?.message} />
          </label>
        )}
      </div>
      <label className="profile-bio">
        Bio (optional)
        <textarea
          placeholder="A little about you, e.g. where you serve in church"
          {...register('bio')}
          rows={3}
          maxLength={300}
          aria-invalid={Boolean(errors.bio)}
          aria-describedby={errors.bio ? 'profile-bio-hint profile-bio-error' : 'profile-bio-hint'}
        />
        <span className="profile-bio-foot">
          <span id="profile-bio-hint">
            A few words about yourself for your profile, such as what you do at church.
          </span>
          <span
            className="profile-bio-count"
            data-near={bioLength >= 280 ? true : undefined}
            aria-hidden="true"
          >
            {bioLength} / 300
          </span>
        </span>
        <FormError id="profile-bio-error" message={errors.bio?.message} />
      </label>
      <label className="profile-option" data-disabled={hasTitle ? undefined : true}>
        <span>
          <strong>Address me by my title</strong>
          <small id="profile-address-hint">
            {hasTitle
              ? 'Your title shows with your name across Oasis Connect, such as “Deacon David Matthews”.'
              : 'Choose a title above to turn this on.'}
          </small>
          <FormError id="profile-address-error" message={errors.addressByTitle?.message} />
        </span>
        <input
          {...register('addressByTitle')}
          type="checkbox"
          disabled={!hasTitle}
          aria-invalid={Boolean(errors.addressByTitle)}
          aria-describedby={
            errors.addressByTitle
              ? 'profile-address-hint profile-address-error'
              : 'profile-address-hint'
          }
        />
      </label>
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
      <label className="profile-option">
        <span>
          <strong>Show my occupation to members</strong>
          <small>When off, only you and church admins can see it.</small>
        </span>
        <input {...register('occupationVisible')} type="checkbox" />
      </label>
      <button className="btn btn-small" type="submit" disabled={profile.busy}>
        {profile.busy ? 'Saving…' : 'Save details'}
      </button>
    </>
  );
}
