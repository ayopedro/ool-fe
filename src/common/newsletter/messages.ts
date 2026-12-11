import { errorMessage } from '../lib/errors';

export function messageFor(failure: unknown) {
  return errorMessage(failure, 'Something went wrong. Please try again.');
}
