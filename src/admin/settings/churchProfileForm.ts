import { z } from 'zod';
import type { ChurchProfile, ChurchProfileInput } from '../../common/settings/churchProfile';

const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required.`).max(max, `Use ${max} characters or fewer.`);
const optional = (max: number) => z.string().trim().max(max, `Use ${max} characters or fewer.`);

const serviceSchema = z.object({
  name: required('A name', 60),
  day: required('A day', 40),
  /** One sitting per line, as admins type them. */
  times: z
    .string()
    .refine((value) => lines(value).length > 0, 'Add at least one time.')
    .refine((value) => lines(value).length <= 6, 'Use six times or fewer.')
    .refine((value) => lines(value).every((line) => line.length <= 40), 'Keep each time short.'),
  online: z.boolean(),
  note: optional(120),
});

export const churchProfileSchema = z.object({
  name: required('The church name', 60),
  formalName: required('The full name', 100),
  venueName: optional(100),
  streetAddress: required('The street address', 120),
  town: required('The town', 60),
  postcode: required('The postcode', 12),
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email address.')]),
  mapUrl: z.union([
    z.literal(''),
    z
      .string()
      .trim()
      .regex(/^https:\/\/\S+$/, 'Use a full https:// link.'),
  ]),
  foundedYear: z
    .string()
    .trim()
    .refine((value) => !value || /^(18|19|20|21)\d\d$/.test(value), 'Enter a year such as 2006.'),
  services: z.array(serviceSchema).max(12, 'Twelve services at most.'),
});

export type ChurchProfileForm = z.infer<typeof churchProfileSchema>;
export type ServiceForm = ChurchProfileForm['services'][number];

export const PROFILE_FIELDS = [
  'name',
  'formalName',
  'venueName',
  'streetAddress',
  'town',
  'postcode',
  'email',
  'mapUrl',
  'foundedYear',
] as const;

export const blankService: ServiceForm = { name: '', day: '', times: '', online: true, note: '' };

function lines(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/** A map link made from the address isn't the admin's own: show it as empty. */
function ownMapUrl(profile: ChurchProfile) {
  return profile.mapUrl.startsWith('https://www.google.com/maps/search/?api=1&query=')
    ? ''
    : profile.mapUrl;
}

export function profileToForm(profile: ChurchProfile): ChurchProfileForm {
  return {
    name: profile.name,
    formalName: profile.formalName,
    venueName: profile.venueName ?? '',
    streetAddress: profile.streetAddress,
    town: profile.town,
    postcode: profile.postcode,
    email: profile.email ?? '',
    mapUrl: ownMapUrl(profile),
    foundedYear: profile.foundedYear ? String(profile.foundedYear) : '',
    services: profile.services.map((service) => ({
      name: service.name,
      day: service.day,
      times: service.times.join('\n'),
      online: service.online,
      note: service.note ?? '',
    })),
  };
}

export function formToProfile(values: ChurchProfileForm): ChurchProfileInput {
  return {
    name: values.name,
    formalName: values.formalName,
    venueName: values.venueName || null,
    streetAddress: values.streetAddress,
    town: values.town,
    postcode: values.postcode.toUpperCase(),
    email: values.email || null,
    mapUrl: values.mapUrl || null,
    foundedYear: values.foundedYear ? Number(values.foundedYear) : null,
    services: values.services.map((service) => ({
      name: service.name,
      day: service.day,
      times: lines(service.times),
      online: service.online,
      note: service.note || null,
    })),
  };
}
