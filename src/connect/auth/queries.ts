import { useLoad } from '../../common/hooks/useLoad';
import { describeInvite } from '../../common/newcomers/api/newcomers';

export function useInvite(token: string) {
  return useLoad(['invite', token], () => describeInvite(token), 'This link isn’t working.', {
    retry: false,
  });
}
