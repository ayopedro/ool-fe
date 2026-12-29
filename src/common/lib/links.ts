import { z } from 'zod';

/** A web link, or nothing: only http and https, so a link can't run script. */
export const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (!value) return true;
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, 'Enter a link beginning with http:// or https://.');
