import { z } from 'zod';
import { firstNameField, lastNameField, optionalPhoneField } from '../../common/auth/formSchemas';
import type { OwnMember } from '../../common/members/types';
import { TITLE_PATTERN } from '../../common/members/titles';
import { AGE_BAND_VALUES, birthdayProblem, splitBirthday } from '../../common/members/birthday';

export const schema = z
  .object({
    title: z
      .string()
      .refine(
        (value) => !value.trim() || TITLE_PATTERN.test(value.trim().replace(/\s+/g, ' ')),
        'Up to 30 letters, such as Mrs, Dr or Deacon.',
      ),
    addressByTitle: z.boolean(),
    firstName: firstNameField,
    lastName: lastNameField,
    phone: optionalPhoneField,
    // UNSPECIFIED is "prefer not to say". Once female or male is saved, only an admin can change it.
    gender: z.enum(['UNSPECIFIED', 'FEMALE', 'MALE']),
    // Day and month only: no year of birth is kept.
    birthMonth: z.string(),
    birthDay: z.string(),
    ageBand: z.union([z.enum(AGE_BAND_VALUES), z.literal('')]),
    weddingDate: z.string(),
    celebrationsVisible: z.boolean(),
    emailVisible: z.boolean(),
    phoneVisible: z.boolean(),
  })
  .superRefine(
    (values, context) => {
      const problem = birthdayProblem(values.birthMonth, values.birthDay);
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

export type Form = z.infer<typeof schema>;

export const empty: Form = {
  title: '',
  addressByTitle: false,
  firstName: '',
  lastName: '',
  phone: '',
  gender: 'UNSPECIFIED',
  birthMonth: '',
  birthDay: '',
  ageBand: '',
  weddingDate: '',
  celebrationsVisible: false,
  // Hidden from other members unless they choose to show them.
  emailVisible: false,
  phoneVisible: false,
};

export function toForm(member: OwnMember): Form {
  return {
    title: member.title ?? '',
    addressByTitle: member.addressByTitle ?? false,
    firstName: member.firstName,
    lastName: member.lastName,
    phone: member.phone ?? '',
    gender: member.gender,
    ...splitBirthday(member.birthday),
    ageBand: (member.ageBand as Form['ageBand'] | null) ?? '',
    weddingDate: member.weddingDate ?? '',
    celebrationsVisible: member.celebrationsVisible ?? false,
    emailVisible: member.emailVisible ?? false,
    phoneVisible: member.phoneVisible ?? false,
  };
}
