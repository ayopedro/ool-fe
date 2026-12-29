import type { UseFormReturn } from 'react-hook-form';
import { FormError } from '../../../common/components/FormError';
import type { OwnMember } from '../../../common/members/types';
import type { AboutForm } from '../welcomeAbout';
import { BirthdayQuestion } from './WelcomeQuestions';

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
      <BirthdayQuestion form={form} busy={busy} member={member} />
    </section>
  );
}
