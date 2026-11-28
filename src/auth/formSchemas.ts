import { z } from 'zod'
import { parsePhoneNumberFromString } from 'libphonenumber-js/max'

export const emailField = z.string().trim().min(1, 'Enter your email address.').email('Enter a valid email address.').max(320)
export const firstNameField = z.string().trim().min(1, 'First name is required.').max(100)
export const lastNameField = z.string().trim().min(1, 'Last name is required.').max(100)
export const optionalPhoneField = z.string().max(40, 'Use 40 characters or fewer.').refine((value) => {
  if (!value.trim()) return true
  const phone = parsePhoneNumberFromString(value.trim(), { defaultCountry: 'GB', extract: false })
  return Boolean(phone?.isValid() && !phone.ext)
}, 'Enter a valid UK number or an international number with its country code.')
export const codeField = z.string().regex(/^[0-9]{6}$/, 'Enter the 6-digit code.')
export const newPasswordField = z.string().min(12, 'Use at least 12 characters.').max(1024)
