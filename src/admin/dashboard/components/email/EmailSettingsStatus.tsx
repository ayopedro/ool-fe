import type { EmailSettingsFormState } from '../../useEmailSettingsForm';

/** Where the settings in use come from, and any campaigns that stop them changing. */
export function EmailSettingsStatus({ state }: { state: EmailSettingsFormState }) {
  const { settings, busy, cancelling, cancelError } = state;
  if (!settings) return null;
  const { source } = settings;
  return (
    <>
      <div className="email-settings-status" role="status">
        <strong>
          {source === 'saved'
            ? 'Saved settings are in use'
            : source === 'environment'
              ? 'Using environment settings'
              : source === 'reconfiguration_required'
                ? 'Email reconfiguration required'
                : 'Email is not configured'}
        </strong>
        <p>
          {source === 'saved'
            ? 'Saved settings take precedence over environment settings.'
            : source === 'reconfiguration_required'
              ? 'Existing settings require reconfiguration. Enter new credentials and save the settings to restore delivery; environment settings will not be used.'
              : 'If configured, environment settings are used until an administrator saves a configuration.'}
        </p>
      </div>
      {'blockingCampaignIds' in settings && settings.blockingCampaignIds.length > 0 && (
        <div className="email-settings-blockers">
          <h3>Campaigns blocking changes</h3>
          <p>
            Cancel remaining deliveries to change these settings. Cancellation cannot be undone.
            Already accepted messages cannot be recalled; unknown outcomes are retained and cannot
            be retried.
          </p>
          <ul>
            {settings.blockingCampaignIds.map((campaignId) => (
              <li key={campaignId}>
                <span>Campaign {campaignId}</span>
                <button
                  className="newsletter-text-button"
                  type="button"
                  aria-label={`Cancel remaining deliveries for campaign ${campaignId}`}
                  disabled={busy || Boolean(cancelling)}
                  onClick={() => {
                    void state.cancelBlockingCampaign(campaignId);
                  }}
                >
                  {cancelling === campaignId ? 'Cancelling…' : 'Cancel remaining deliveries'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {cancelError && (
        <p className="error newsletter-feedback" role="alert">
          {cancelError}
        </p>
      )}
    </>
  );
}
