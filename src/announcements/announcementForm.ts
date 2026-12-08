import { z } from 'zod';

export type AnnouncementEdit = {
  title: string;
  body: string;
  date: string;
  time: string;
  location: string;
  imageAlt: string;
  image: File | null;
  removeImage: boolean;
};

export const schema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(200),
  body: z.string().max(5000),
  date: z.string(),
  time: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a valid time.'),
  location: z.string().max(500),
  imageAlt: z.string().max(500),
});

export type Values = z.infer<typeof schema>;
