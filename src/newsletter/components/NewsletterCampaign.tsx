import type { CampaignRecord } from '../campaigns';
import { useCampaignActions } from '../useCampaignActions';

type Props = {
  record: CampaignRecord;
  update: (record: CampaignRecord) => void;
  remove: (requestId: string) => void;
  starting: boolean;
};

export function NewsletterCampaign({ record, update, remove, starting }: Props) {
  const {
    campaign,
    notFound,
    error,
    cancelError,
    busy,
    refresh,
    resume,
    cancel,
    retryUnknown,
    dismiss,
  } = useCampaignActions(record, update, remove);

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
