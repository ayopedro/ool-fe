import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../../common/auth/api/auth';
import { getCampaign, type Campaign } from '../../common/newsletter/api/newsletter';
import type { CampaignRecord } from './campaigns';

export function isFinished(campaign: Campaign | null | undefined) {
  return (
    campaign?.status === 'completed' ||
    campaign?.status === 'completed_with_unknown' ||
    campaign?.status === 'cancelled'
  );
}

export const campaignKey = (record: CampaignRecord) => [
  'newsletter-campaign',
  record.requestId,
  record.campaignId ?? null,
];

/**
 * A tracked campaign's live status, polled every five seconds until it finishes.
 * Before the server has confirmed the campaign, "not found" is an answer rather than an error.
 */
export function useCampaignStatus(
  record: CampaignRecord,
  update: (record: CampaignRecord) => void,
) {
  return useQuery({
    queryKey: campaignKey(record),
    queryFn: async () => {
      try {
        const current = await getCampaign(record.campaignId ?? record.requestId);
        if (
          current.id !== record.requestId ||
          current.documentId !== record.documentId ||
          current.revision !== record.revision
        ) {
          throw new Error(
            'The saved request belongs to a different newsletter. Check delivery before taking further action.',
          );
        }
        if (!record.campaignId) update({ ...record, campaignId: current.id });
        return { campaign: current, notFound: false };
      } catch (failure) {
        if (!record.campaignId && failure instanceof ApiError && failure.status === 404)
          return { campaign: null, notFound: true };
        throw failure;
      }
    },
    // Keep showing the last status while it reloads under a new key.
    placeholderData: (previous) => (previous?.campaign ? previous : undefined),
    staleTime: 0,
    retry: false,
    refetchInterval: (current) => (isFinished(current.state.data?.campaign) ? false : 5000),
    refetchIntervalInBackground: true,
  });
}
