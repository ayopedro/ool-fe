import type { UseFormReturn } from 'react-hook-form';
import { FormError } from '../../../common/components/FormError';
import type { OwnMember } from '../../../common/members/types';
import { type AboutForm, latestBirthDate } from '../welcomeAbout';

type FormProps = { form: UseFormReturn<AboutForm>; busy: boolean };

const longDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(`${value}T12:00:00`),
  );

/** Gender, as three large choices. */
export function GenderQuestion({ form, busy }: FormProps) {
  const { register, formState } = form;
  const error = formState.errors.gender?.message;
  return (
    <fieldset
      className="welcome-choices"
      disabled={busy}
      aria-labelledby="welcome-question"
      aria-invalid={Boolean(error)}
      aria-describedby={error ? 'welcome-gender-error' : undefined}
    >
      {(
        [
          ['FEMALE', 'Female'],
          ['MALE', 'Male'],
          ['UNSPECIFIED', 'Prefer not to say'],
        ] as const
      ).map(([value, label]) => (
        <label key={value}>
          <input {...register('gender')} type="radio" value={value} />
          <span>{label}</span>
        </label>
      ))}
      <FormError id="welcome-gender-error" message={error} />
    </fieldset>
  );
}

/** Date of birth (fixed once saved), and whether to celebrate it with the church. */
export function BirthdayQuestion({
  form,
  busy,
  member,
}: FormProps & { member: OwnMember | null | undefined }) {
  const { register, formState } = form;
  const error = formState.errors.dateOfBirth?.message;
  const fixed = member?.dateOfBirth ?? null;
  return (
    <>
      {fixed ? (
        <p className="welcome-birthday-fixed">
          Date of birth: <strong>{longDate(fixed)}</strong>
        </p>
      ) : (
        <label className="welcome-birthday">
          Date of birth
          <input
            {...register('dateOfBirth')}
            type="date"
            max={latestBirthDate()}
            disabled={busy}
            aria-invalid={Boolean(error)}
            aria-describedby={`welcome-birthday-hint${error ? ' welcome-birthday-error' : ''}`}
          />
          <small id="welcome-birthday-hint">
            Please check it: once saved, only an admin can correct it.
          </small>
          <FormError id="welcome-birthday-error" message={error} />
        </label>
      )}
      <label className="welcome-emails">
        <input {...register('celebrationsVisible')} type="checkbox" disabled={busy} />
        <span>
          <strong>Celebrate my birthday with the church</strong>
          <small>
            Turned off by default. If you turn it on, members will see your birthday on the feed
            (the day and month only). You can change this any time in your profile.
          </small>
        </span>
      </label>
    </>
  );
}
