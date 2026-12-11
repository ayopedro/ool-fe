import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useConfirmation } from '../../common/components/useConfirmation';
import { errorMessage } from '../../common/lib/errors';
import {
  cancelCampaign,
  retryCampaign,
  sendNewsletter,
} from '../../common/newsletter/api/newsletter';
import type { CampaignRecord } from './campaigns';
import { campaignKey, useCampaignStatus } from './queries';

function messageFor(failure: unknown) {
  return errorMessage(failure, 'Something went wrong. Please try again.');
}

/** A tracked campaign's status and what can be done to it: resume, cancel, retry or forget. */
export function useCampaignActions(
  record: CampaignRecord,
  update: (record: CampaignRecord) => void,
  remove: (requestId: string) => void,
) {
  const confirm = useConfirmation();
  const queryClient = useQueryClient();
  // An action's error shows until the status next loads successfully.
  const [actionError, setActionError] = useState<{ message: string; at: number } | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const query = useCampaignStatus(record, update);
  const campaign = query.data?.campaign ?? null;
  const loadError = query.isError ? messageFor(query.error) : null;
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
      await queryClient.resetQueries({ queryKey: campaignKey(record) });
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

  return {
    campaign,
    notFound: query.data?.notFound ?? false,
    error: actionError && actionError.at >= query.dataUpdatedAt ? actionError.message : loadError,
    cancelError,
    busy,
    refresh,
    resume,
    cancel,
    retryUnknown,
    dismiss,
  };
}
