import { z } from 'zod';
import { CHILD_AGE_BANDS, type Child, type ChildAgeBand } from '../../common/children/types';
import { birthdayProblem, joinBirthday, splitBirthday } from '../../common/members/birthday';

const name = (label: string) =>
  z.string().trim().min(1, `${label} is required.`).max(30, 'Use 30 characters or fewer.');

const bandValues = CHILD_AGE_BANDS.map(([value]) => value) as [ChildAgeBand, ...ChildAgeBand[]];

export const childSchema = z
  .object({
    firstName: name('First name'),
    lastName: name('Last name'),
    birthMonth: z.string(),
    birthDay: z.string(),
    ageBand: z.union([z.enum(bandValues), z.literal('')]),
    gender: z.enum(['MALE', 'FEMALE', '']),
    birthdayShared: z.boolean(),
    /** For a new child: add your spouse as their other parent too. */
    withSpouse: z.boolean(),
  })
  .superRefine((values, context) => {
    const problem =
      !values.birthMonth && !values.birthDay
        ? 'Choose their birthday.'
        : birthdayProblem(values.birthMonth, values.birthDay);
    if (problem)
      context.addIssue({
        code: 'custom',
        message: problem,
        path: [values.birthMonth ? 'birthDay' : 'birthMonth'],
      });
    if (!values.ageBand)
      context.addIssue({ code: 'custom', message: 'Choose their age.', path: ['ageBand'] });
    if (!values.gender)
      context.addIssue({ code: 'custom', message: 'Choose boy or girl.', path: ['gender'] });
  });

export type ChildForm = z.infer<typeof childSchema>;
/** What's sent when saving: withSpouse only for a new child of someone with a spouse. */
export type ChildValues = {
  firstName: string;
  lastName: string;
  birthday: string;
  ageBand: ChildAgeBand;
  gender: 'MALE' | 'FEMALE';
  birthdayShared: boolean;
  withSpouse?: boolean;
};

/** The saved form, as the API takes it. */
export function childValues(values: ChildForm) {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    birthday: joinBirthday(values.birthMonth, values.birthDay) as string,
    ageBand: values.ageBand as ChildAgeBand,
    gender: values.gender as 'MALE' | 'FEMALE',
    birthdayShared: values.birthdayShared,
  };
}

export function childToForm(child: Child | null, lastName = ''): ChildForm {
  return child
    ? {
        firstName: child.firstName,
        lastName: child.lastName,
        ...splitBirthday(child.birthday),
        ageBand: child.ageBand ?? '',
        gender: child.gender === 'UNSPECIFIED' ? '' : child.gender,
        birthdayShared: child.birthdayShared,
        withSpouse: false,
      }
    : {
        firstName: '',
        lastName,
        birthMonth: '',
        birthDay: '',
        ageBand: '',
        gender: '',
        birthdayShared: false,
        withSpouse: true,
      };
}

export const inviteSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter their email address.')
    .email('Enter a valid email address.')
    .max(320),
});

export type InviteForm = z.infer<typeof inviteSchema>;
