import type { UseFormReturn } from 'react-hook-form';
import { FormError } from '../../../common/components/FormError';
import type { OwnMember } from '../../../common/members/types';
import { type AboutForm, latestBirthDate } from '../welcomeAbout';

const longDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(`${value}T12:00:00`),
  );

/** Gender and date of birth (required), and whether to share their birthday (off by default). */
export function WelcomeAboutYou({
  form,
  member,
  busy,
}: {
  form: UseFormReturn<AboutForm>;
  member: OwnMember | null | undefined;
  busy: boolean;
}) {
  const { register, formState } = form;
  const { errors } = formState;
  const fixedBirthday = member?.dateOfBirth ?? null;

  return (
    <section className="welcome-about" aria-labelledby="welcome-about-title">
      <h2 id="welcome-about-title">About you</h2>
      <p>
        Your date of birth stays private. The church uses it, with your gender, for groups and
        anonymous statistics, never to show your age. Please check both: once saved, only an admin
        can change them.
      </p>
      <fieldset
        className="welcome-gender"
        disabled={busy}
        aria-invalid={Boolean(errors.gender)}
        aria-describedby={errors.gender ? 'welcome-gender-error' : undefined}
      >
        <legend>Gender</legend>
        <label>
          <input {...register('gender')} type="radio" value="FEMALE" />
          Female
        </label>
        <label>
          <input {...register('gender')} type="radio" value="MALE" />
          Male
        </label>
        <label>
          <input {...register('gender')} type="radio" value="UNSPECIFIED" />
          Prefer not to say
        </label>
        <FormError id="welcome-gender-error" message={errors.gender?.message} />
      </fieldset>
      {fixedBirthday ? (
        <p className="welcome-birthday-fixed">
          Date of birth: <strong>{longDate(fixedBirthday)}</strong>
        </p>
      ) : (
        <label className="welcome-birthday">
          Date of birth
          <input
            {...register('dateOfBirth')}
            type="date"
            max={latestBirthDate()}
            disabled={busy}
            aria-invalid={Boolean(errors.dateOfBirth)}
            aria-describedby={`welcome-birthday-hint${errors.dateOfBirth ? ' welcome-birthday-error' : ''}`}
          />
          <small id="welcome-birthday-hint">
            Please check it: once saved, only an admin can correct it.
          </small>
          <FormError id="welcome-birthday-error" message={errors.dateOfBirth?.message} />
        </label>
      )}
      <label className="welcome-emails">
        <input {...register('celebrationsVisible')} type="checkbox" disabled={busy} />
        <span>
          <strong>Celebrate my birthday with the church</strong>
          <small>
            Members will see your birthday on the feed, the day and month only. Off unless you tick
            it, and you can change it any time in your profile.
          </small>
        </span>
      </label>
    </section>
  );
}
