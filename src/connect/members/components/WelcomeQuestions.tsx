import type { UseFormReturn } from 'react-hook-form';
import { FormError } from '../../../common/components/FormError';
import { BirthdayPicker } from '../../../common/components/BirthdayPicker';
import { AGE_BANDS } from '../../../common/members/birthday';
import type { AboutForm } from '../welcomeAbout';

type FormProps = { form: UseFormReturn<AboutForm>; busy: boolean };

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

/** Their birthday (day and month, no year), and whether to celebrate it with the church. */
export function BirthdayQuestion({ form, busy }: FormProps) {
  const { register, formState } = form;
  const error = formState.errors.birthMonth?.message ?? formState.errors.birthDay?.message;
  return (
    <>
      <BirthdayPicker
        id="welcome-birthday"
        label="Birthday"
        month={register('birthMonth')}
        day={register('birthDay')}
        error={error}
        hint="Just the day and month. We don’t ask for the year."
        disabled={busy}
      />
      <label className="welcome-emails">
        <input {...register('celebrationsVisible')} type="checkbox" disabled={busy} />
        <span>
          <strong>Celebrate my birthday with the church</strong>
          <small>
            Turned off by default. If you turn it on, members will see your birthday on the feed.
            You can change this any time in your profile.
          </small>
        </span>
      </label>
    </>
  );
}

/** Their age range, as large choices: labelled by the question's heading, or by a legend. */
export function AgeQuestion({ form, busy, legend }: FormProps & { legend?: string }) {
  const { register, formState } = form;
  const error = formState.errors.ageBand?.message;
  return (
    <fieldset
      className="welcome-choices welcome-ages"
      disabled={busy}
      aria-labelledby={legend ? undefined : 'welcome-question'}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? 'welcome-age-error' : undefined}
    >
      {legend && <legend>{legend}</legend>}
      {AGE_BANDS.map(([value, label]) => (
        <label key={value}>
          <input {...register('ageBand')} type="radio" value={value} />
          <span>{label}</span>
        </label>
      ))}
      <FormError id="welcome-age-error" message={error} />
    </fieldset>
  );
}
