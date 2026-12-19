import { errorMessage } from '../lib/errors';
import { fallbackProfile } from '../data/site';

export function messageFor(failure: unknown) {
  return errorMessage(failure, 'Something went wrong. Please try again.');
}

/** Most Sundays have two services, each with its own bulletin. */
export const SERVICE_TITLES = ['First service', 'Second service'];

export const sundayTimes =
  fallbackProfile.services.find((service) => service.day === 'Sundays')?.times ?? [];
