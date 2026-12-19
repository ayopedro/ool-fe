import { z } from 'zod';
import { ageFrom } from '../../common/children/birthday';
import type { Child } from '../../common/children/types';

const name = (label: string) =>
  z.string().trim().min(1, `${label} is required.`).max(30, 'Use 30 characters or fewer.');

export const childSchema = z.object({
  firstName: name('First name'),
  lastName: name('Last name'),
  dateOfBirth: z
    .string()
    .min(1, 'Enter their date of birth.')
    .refine((value) => (ageFrom(value) ?? -1) >= 0, 'Enter a date in the past.')
    .refine((value) => (ageFrom(value) ?? 0) < 18, 'Children can be added until they turn 18.'),
  birthdayShared: z.boolean(),
  /** For a new child: add your spouse as their other parent too. */
  withSpouse: z.boolean(),
});

export type ChildForm = z.infer<typeof childSchema>;
/** What's sent when saving: withSpouse only for a new child of someone with a spouse. */
export type ChildValues = Omit<ChildForm, 'withSpouse'> & { withSpouse?: boolean };

export function childToForm(child: Child | null, lastName = ''): ChildForm {
  return child
    ? {
        firstName: child.firstName,
        lastName: child.lastName,
        dateOfBirth: child.dateOfBirth,
        birthdayShared: child.birthdayShared,
        withSpouse: false,
      }
    : { firstName: '', lastName, dateOfBirth: '', birthdayShared: false, withSpouse: true };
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
