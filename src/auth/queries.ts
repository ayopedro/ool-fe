import { useLoad } from '../hooks/useLoad';
import { describeInvite } from '../newcomers/api/newcomers';

export function useInvite(token: string) {
  return useLoad(['invite', token], () => describeInvite(token), 'This link isn’t working.', {
    retry: false,
  });
}
