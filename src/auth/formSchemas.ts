import { z } from 'zod';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

export const emailField = z
  .string()
  .trim()
  .min(1, 'Enter your email address.')
  .email('Enter a valid email address.')
  .max(320);
export const firstNameField = z.string().trim().min(1, 'First name is required.').max(100);
export const lastNameField = z.string().trim().min(1, 'Last name is required.').max(100);
export const optionalPhoneField = z
  .string()
  .max(40, 'Use 40 characters or fewer.')
  .refine((value) => {
    if (!value.trim()) return true;
    const phone = parsePhoneNumberFromString(value.trim(), {
      defaultCountry: 'GB',
      extract: false,
    });
    return Boolean(phone?.isValid() && !phone.ext);
  }, 'Enter a valid UK number or an international number with its country code.');
export const codeField = z.string().regex(/^[0-9]{6}$/, 'Enter the 6-digit code.');
export const PASSWORD_CHANGED_NOTICE = 'Password changed, please sign in again.';
export const PASSWORD_HINT = 'Use at least 8 characters, with at least one letter and one number.';
// Mirrors the API rule. Length counts characters, so an emoji counts once. Common passwords are checked by the API.
const passwordPattern = /^(?=[\s\S]*\p{L})(?=[\s\S]*\p{N})[\s\S]{8,}$/u;
export const newPasswordField = z.string().max(1024).regex(passwordPattern, PASSWORD_HINT);
