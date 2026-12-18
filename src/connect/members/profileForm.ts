import { z } from 'zod';
import { firstNameField, lastNameField, optionalPhoneField } from '../../common/auth/formSchemas';
import type { OwnMember } from '../../common/members/types';
import { ageFrom } from '../../common/children/birthday';
import { MIN_ACCOUNT_AGE } from '../../common/children/types';

export const schema = z.object({
  firstName: firstNameField,
  lastName: lastNameField,
  phone: optionalPhoneField,
  // Everyone gives their gender when they sign up, and can't clear it afterwards.
  gender: z
    .enum(['UNSPECIFIED', 'FEMALE', 'MALE'])
    .refine((value): boolean => value !== 'UNSPECIFIED', 'Choose your gender.'),
  dateOfBirth: z
    .string()
    .refine(
      (value) => (ageFrom(value) ?? MIN_ACCOUNT_AGE) >= MIN_ACCOUNT_AGE,
      `You need to be ${MIN_ACCOUNT_AGE} or older to have an account.`,
    ),
  weddingDate: z.string(),
  celebrationsVisible: z.boolean(),
  emailVisible: z.boolean(),
  phoneVisible: z.boolean(),
});

export type Form = z.infer<typeof schema>;

export const empty: Form = {
  firstName: '',
  lastName: '',
  phone: '',
  gender: 'UNSPECIFIED',
  dateOfBirth: '',
  weddingDate: '',
  celebrationsVisible: false,
  emailVisible: true,
  phoneVisible: true,
};

export function toForm(member: OwnMember): Form {
  return {
    firstName: member.firstName,
    lastName: member.lastName,
    phone: member.phone ?? '',
    gender: member.gender,
    dateOfBirth: member.dateOfBirth ?? '',
    weddingDate: member.weddingDate ?? '',
    celebrationsVisible: member.celebrationsVisible ?? false,
    emailVisible: member.emailVisible ?? true,
    phoneVisible: member.phoneVisible ?? true,
  };
}
