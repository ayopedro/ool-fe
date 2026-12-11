import { errorMessage } from '../../common/lib/errors';

export function message(failure: unknown) {
  return errorMessage(failure, 'Something went wrong. Please try again.');
}
