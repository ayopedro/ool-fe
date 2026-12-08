import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '../../auth/api/auth';
import { cancelCampaign, getCampaign, retryCampaign, sendNewsletter } from '../api/newsletter';
import type { Campaign } from '../api/newsletter';
import type { CampaignRecord } from '../campaigns';
import { useConfirmation } from '../../components/useConfirmation';
import { errorMessage } from '../../lib/errors';

type Props = {
  record: CampaignRecord;
  update: (record: CampaignRecord) => void;
  remove: (requestId: string) => void;
  starting: boolean;
};

function isFinished(campaign: Campaign | null | undefined) {
  return (
    campaign?.status === 'completed' ||
    campaign?.status === 'completed_with_unknown' ||
    campaign?.status === 'cancelled'
  );
}

function messageFor(failure: unknown) {
  return errorMessage(failure, 'Something went wrong. Please try again.');
}

export function NewsletterCampaign({ record, update, remove, starting }: Props) {
  const confirm = useConfirmation();
  // An action's error shows until the status next loads successfully.
  const [actionError, setActionError] = useState<{ message: string; at: number } | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const queryKey = ['newsletter-campaign', record.requestId, record.campaignId ?? null];

  const query = useQuery({
    queryKey,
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
    // Live status: poll every five seconds until the campaign has finished.
    staleTime: 0,
    retry: false,
    refetchInterval: (current) => (isFinished(current.state.data?.campaign) ? false : 5000),
    refetchIntervalInBackground: true,
  });
  const campaign = query.data?.campaign ?? null;
  const notFound = query.data?.notFound ?? false;
  const loadError = query.isError ? messageFor(query.error) : null;
  const error =
    actionError && actionError.at >= query.dataUpdatedAt ? actionError.message : loadError;
  const setError = (message: string | null) =>
    setActionError(message === null ? null : { message, at: Date.now() });
  const refresh = () => query.refetch();

  async function resume() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await sendNewsletter(record.documentId, record.revision, record.requestId);
      if (result.campaignId !== record.requestId)
        throw new Error(
          'The server returned an unexpected campaign ID. Check delivery before sending again.',
        );
      update({ ...record, campaignId: result.campaignId });
      toast.success('Newsletter campaign started.');
    } catch (failure) {
      setError(
        `${messageFor(failure)} Check the campaign status or resume this request; do not start a duplicate.`,
      );
      toast.error('The send request could not be resumed. Check the recovery guidance below.');
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    if (busy || !record.campaignId) return;
    if (
      !(await confirm({
        message:
          'Cancel remaining deliveries? This cannot be undone. Already accepted messages cannot be recalled, and unknown outcomes may already have been delivered and cannot be retried after cancellation.',
        confirmLabel: 'Cancel deliveries',
      }))
    )
      return;
    setBusy(true);
    setCancelError(null);
    try {
      await cancelCampaign(record.campaignId);
      toast.success('Cancellation requested.');
      await refresh();
    } catch (failure) {
      setCancelError(`${messageFor(failure)} Refresh the campaign status and try again if needed.`);
      toast.error('Cancellation could not be confirmed. Check the guidance below.');
    } finally {
      setBusy(false);
    }
  }

  async function retryUnknown() {
    if (busy || !record.campaignId) return;
    if (
      !record.retryRequestId &&
      !(await confirm({
        message:
          'Some messages may already have been accepted by the provider. Retrying them may send duplicates. Continue?',
        confirmLabel: 'Retry',
      }))
    )
      return;
    setBusy(true);
    setError(null);
    try {
      const retryRequestId = record.retryRequestId ?? crypto.randomUUID();
      if (!record.retryRequestId) update({ ...record, retryRequestId });
      await retryCampaign(record.campaignId, retryRequestId);
      toast.success('Retry requested.');
      const { retryRequestId: _, ...next } = record;
      update(next);
      // Forget the old status and load it afresh.
      await queryClient.resetQueries({ queryKey });
    } catch (failure) {
      setError(
        `${messageFor(failure)} Resume this retry using the same request to avoid duplicate retries.`,
      );
      toast.error('The retry could not be confirmed. Check the recovery guidance below.');
    } finally {
      setBusy(false);
    }
  }

  async function dismiss() {
    const warning =
      campaign?.status === 'completed' && !record.retryRequestId
        ? 'Remove this campaign from this browser?'
        : 'Removing this campaign loses local tracking. Messages may already have been accepted and sending again could create duplicates. Continue?';
    if (!(await confirm({ message: warning, confirmLabel: 'Remove tracking' }))) return;
    try {
      remove(record.requestId);
      toast.success('Campaign tracking removed from this browser.');
    } catch (failure) {
      setError(messageFor(failure));
      toast.error('Campaign tracking could not be removed.');
    }
  }

  return (
    <section className="newsletter-campaign">
      <h2>Campaign {record.requestId}</h2>
      <p>Newsletter: {record.documentId}</p>
      {campaign ? (
        <>
          <p role="status">Status: {campaign.status.replaceAll('_', ' ')}</p>
          <p>
            {campaign.counts.accepted} accepted by the email provider, {campaign.counts.pending}{' '}
            pending, {campaign.counts.sending} sending, {campaign.counts.unknown} unknown,{' '}
            {campaign.counts.skipped} skipped. Acceptance does not guarantee delivery.
          </p>
          {campaign.counts.unknown > 0 && (
            <p>
              {campaign.status === 'cancelled'
                ? 'Unknown outcomes may already have been accepted and cannot be retried after cancellation.'
                : 'Unknown outcomes may already have been accepted. Retrying may send duplicates.'}
            </p>
          )}
          {campaign.status !== 'cancelled' &&
            (campaign.status === 'completed_with_unknown' || record.retryRequestId) && (
              <button
                className="btn btn-ghost btn-small"
                type="button"
                disabled={busy}
                onClick={retryUnknown}
              >
                {busy
                  ? 'Please wait…'
                  : record.retryRequestId
                    ? 'Resume retry'
                    : 'Retry unknown outcomes'}
              </button>
            )}
        </>
      ) : (
        <p role="status">
          {notFound
            ? 'No campaign found yet. Resume the same request to check or start it safely.'
            : 'Checking campaign status…'}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {cancelError && (
        <p className="error" role="alert">
          {cancelError}
        </p>
      )}
      <div className="newsletter-campaign-actions">
        {!record.campaignId && (
          <button
            className="btn btn-small"
            type="button"
            disabled={busy || starting}
            onClick={resume}
          >
            {busy || starting ? 'Please wait…' : 'Resume send request'}
          </button>
        )}
        {record.campaignId &&
          campaign &&
          (campaign.status === 'processing' || campaign.status === 'completed_with_unknown') && (
            <button
              className="newsletter-text-button"
              type="button"
              disabled={busy || starting}
              onClick={cancel}
            >
              Cancel remaining deliveries
            </button>
          )}
        <button
          className="newsletter-text-button"
          type="button"
          disabled={busy || starting}
          onClick={() => {
            void refresh();
          }}
        >
          Refresh status
        </button>
        {(campaign?.status === 'completed' ||
          campaign?.status === 'completed_with_unknown' ||
          campaign?.status === 'cancelled' ||
          notFound) && (
          <button
            className="newsletter-text-button"
            type="button"
            disabled={busy || starting}
            onClick={dismiss}
          >
            Remove tracking
          </button>
        )}
      </div>
    </section>
  );
}
