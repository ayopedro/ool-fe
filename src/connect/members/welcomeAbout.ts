import { z } from 'zod';
import type { OwnMember } from '../../common/members/types';
import {
  AGE_BAND_VALUES,
  birthdayProblem,
  joinBirthday,
  splitBirthday,
} from '../../common/members/birthday';

/**
 * What the welcome step asks everyone: gender, their birthday (day and month, no year) and their
 * age range, all required, and whether to share their birthday with the church (off unless they
 * tick it). "Prefer not to say" is saved as UNSPECIFIED, the same as no answer.
 */
export const aboutSchema = z
  .object({
    gender: z.enum(['FEMALE', 'MALE', 'UNSPECIFIED'], {
      message: 'Choose your gender, or prefer not to say.',
    }),
    birthMonth: z.string(),
    birthDay: z.string(),
    ageBand: z.enum(AGE_BAND_VALUES, { message: 'Choose your age range.' }),
    celebrationsVisible: z.boolean(),
  })
  .superRefine(
    (values, context) => {
      const problem =
        birthdayProblem(values.birthMonth, values.birthDay) ??
        (values.birthMonth ? null : 'Choose your birthday.');
      if (problem)
        context.addIssue({
          code: 'custom',
          path: [values.birthMonth ? 'birthDay' : 'birthMonth'],
          message: problem,
        });
    },
    // Checked even while other answers are missing, so the birthday question can't be skipped.
    { when: ({ value }) => typeof (value as { birthMonth?: unknown })?.birthMonth === 'string' },
  );

export type AboutForm = z.infer<typeof aboutSchema>;

/** Starts from what's already on their profile; sharing starts off. */
export function aboutDefaults(member: OwnMember | null | undefined) {
  return {
    gender: member && member.gender !== 'UNSPECIFIED' ? member.gender : undefined,
    ...splitBirthday(member?.birthday),
    ageBand: member?.ageBand ?? undefined,
    celebrationsVisible: member?.celebrationsVisible ?? false,
  } as AboutForm;
}

/** What to save. */
export function aboutChanges(values: AboutForm) {
  return {
    gender: values.gender,
    birthday: joinBirthday(values.birthMonth, values.birthDay),
    ageBand: values.ageBand,
    celebrationsVisible: values.celebrationsVisible,
  };
}

/**
 * True when a member who's already set up still has no birthday or age range on file. Gender
 * isn't checked: "prefer not to say" and no answer look the same.
 */
export function needsAbout(member: OwnMember | null | undefined) {
  if (!member) return false;
  return !member.birthday || !member.ageBand;
}
