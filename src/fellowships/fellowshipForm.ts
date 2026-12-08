import { z } from 'zod';

export const meetingDays = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/London';

export function validUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export const createSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter a fellowship name.').max(200),
    description: z.string().trim().min(1, 'Enter a description.').max(10000),
    area: z.string().trim().min(1, 'Enter an area.').max(120),
    meetingDayOfWeek: z.number().int().min(0).max(6),
    meetingStartTime: z.string().min(1, 'Enter a start time.'),
    timezone: z
      .string()
      .trim()
      .min(1, 'Enter a time zone.')
      .refine((value) => {
        try {
          new Intl.DateTimeFormat('en', { timeZone: value });
          return true;
        } catch {
          return false;
        }
      }, 'Enter a valid IANA time zone, such as Europe/London.'),
    meetingMode: z.enum(['ONLINE', 'IN_PERSON', 'HYBRID']),
    onlineMeetingUrl: z.string().max(2048),
    venueName: z.string().max(200),
    address: z.string().max(1000),
  })
  .superRefine((value, ctx) => {
    if (value.meetingMode !== 'IN_PERSON' && !validUrl(value.onlineMeetingUrl.trim())) {
      ctx.addIssue({
        code: 'custom',
        path: ['onlineMeetingUrl'],
        message: 'Enter a valid online meeting link beginning with http:// or https://.',
      });
    }
  });

export type CreateValues = z.infer<typeof createSchema>;
