import type { NewcomerDetails } from './api/newcomers';

/** Turns the form into what the API expects: empty text becomes null. */
export function cleanNewcomer(value: NewcomerDetails): NewcomerDetails {
  const text = (input?: string | null) => input?.trim() || null;
  return {
    firstName: value.firstName.trim(),
    lastName: value.lastName.trim(),
    email: text(value.email),
    phone: text(value.phone),
    area: text(value.area),
    heardFrom: value.heardFrom || null,
    interests: value.interests ?? [],
    prayerRequest: text(value.prayerRequest),
    message: text(value.message),
    wantsVisit: value.wantsVisit ?? false,
    createAccount: value.createAccount ?? false,
  };
}

/** A problem to show before sending, or null. */
export function newcomerProblem(value: NewcomerDetails) {
  if (!value.firstName.trim() || !value.lastName.trim()) return 'Add a first and last name.';
  if (!value.email?.trim() && !value.phone?.trim()) return 'Add an email address or phone number.';
  if (value.createAccount && !value.email?.trim())
    return 'An email address is needed to create an account.';
  return null;
}
