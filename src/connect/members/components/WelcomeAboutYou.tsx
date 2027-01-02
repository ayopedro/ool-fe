import type { UseFormReturn } from 'react-hook-form';
import { FormError } from '../../../common/components/FormError';
import type { AboutForm } from '../welcomeAbout';
import { AgeQuestion, BirthdayQuestion } from './WelcomeQuestions';

/** Gender, birthday and age range (required), and whether to share their birthday (off by default). */
export function WelcomeAboutYou({ form, busy }: { form: UseFormReturn<AboutForm>; busy: boolean }) {
  const { register, formState } = form;
  const { errors } = formState;

  return (
    <section className="welcome-about" aria-labelledby="welcome-about-title">
      <h2 id="welcome-about-title">About you</h2>
      <p>
        We ask for your birthday (just the day and month) and your age range, never your year of
        birth. Your age range is only used for anonymous statistics. Please check your gender: once
        saved, only an admin can change it.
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
      <BirthdayQuestion form={form} busy={busy} />
      <AgeQuestion form={form} busy={busy} legend="Age range" />
    </section>
  );
}
