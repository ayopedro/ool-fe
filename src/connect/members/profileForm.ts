import { z } from 'zod';
import { firstNameField, lastNameField, optionalPhoneField } from '../../common/auth/formSchemas';
import type { OwnMember } from '../../common/members/types';

export const schema = z.object({
  firstName: firstNameField,
  lastName: lastNameField,
  phone: optionalPhoneField,
  gender: z.enum(['UNSPECIFIED', 'FEMALE', 'MALE']),
  dateOfBirth: z.string(),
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
