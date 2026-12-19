import { z } from 'zod';
import { ageFrom } from '../../common/children/birthday';
import { MIN_ACCOUNT_AGE } from '../../common/children/types';
import type { OwnMember } from '../../common/members/types';

/**
 * What the welcome step asks everyone: gender and date of birth (both required), and whether to
 * share their birthday with the church (off unless they tick it). "Prefer not to say" is saved as
 * UNSPECIFIED, the same as no answer.
 */
export const aboutSchema = z.object({
  gender: z.enum(['FEMALE', 'MALE', 'UNSPECIFIED'], {
    message: 'Choose your gender, or prefer not to say.',
  }),
  dateOfBirth: z
    .string()
    .min(1, 'Enter your date of birth.')
    .refine((value) => (ageFrom(value) ?? -1) >= 0, 'Enter a date in the past.')
    .refine(
      (value) => (ageFrom(value) ?? MIN_ACCOUNT_AGE) >= MIN_ACCOUNT_AGE,
      `You need to be ${MIN_ACCOUNT_AGE} or older to have an account.`,
    ),
  celebrationsVisible: z.boolean(),
});

export type AboutForm = z.infer<typeof aboutSchema>;

/** Starts from what's already on their profile; sharing starts off. */
export function aboutDefaults(member: OwnMember | null | undefined) {
  return {
    gender: member && member.gender !== 'UNSPECIFIED' ? member.gender : undefined,
    dateOfBirth: member?.dateOfBirth ?? '',
    celebrationsVisible: member?.celebrationsVisible ?? false,
  } as AboutForm;
}

/**
 * What to save. A date of birth already on the profile can't be changed by the member, so it's
 * only sent when it's new.
 */
export function aboutChanges(values: AboutForm, member: OwnMember | null | undefined) {
  return {
    gender: values.gender,
    celebrationsVisible: values.celebrationsVisible,
    ...(member?.dateOfBirth ? {} : { dateOfBirth: values.dateOfBirth }),
  };
}

/** The latest date of birth allowed: someone turning 15 today. */
export function latestBirthDate(today = new Date()) {
  const date = new Date(today);
  date.setFullYear(date.getFullYear() - MIN_ACCOUNT_AGE);
  return date.toLocaleDateString('en-CA');
}

/**
 * True when a member who's already set up still has no date of birth on file. Gender isn't
 * checked: "prefer not to say" and no answer look the same.
 */
export function needsAbout(member: OwnMember | null | undefined) {
  if (!member) return false;
  return !member.dateOfBirth;
}
