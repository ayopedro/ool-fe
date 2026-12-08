import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { toast } from 'sonner';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApiError } from '../auth/api';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { applyServerErrors, formErrorMessage } from '../auth/formErrors';
import {
  canKeepCredential,
  emailSettingsSchema,
  getEmailSettings,
  getNewsletterEmailSettings,
  redactCredentialErrors,
  saveEmailSettings,
  saveNewsletterEmailSettings,
} from '../auth/emailSettings';
import type {
  EmailSettings,
  EmailSettingsValues,
  NewsletterEmailSettings,
} from '../auth/emailSettings';
import { FormError } from '../components/FormError';
import { useConfirmation } from '../components/Confirmation';
import { cancelCampaign } from '../newsletter/api';
import './Newsletter.css';
import './AdminEmailSettings.css';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { MemberEmailSettings } from '../admin/MemberEmailSettings';

const fields = [
  'from',
  'apiKey',
  'provider',
  'host',
  'port',
  'secure',
  'username',
  'password',
] as const;

function formValues(settings: EmailSettings): EmailSettingsValues {
  return {
    from: settings.from ?? '',
    apiKey: '',
    provider: settings.provider,
    host: settings.host ?? '',
    port: settings.port ?? 587,
    secure: settings.secure ?? false,
    username: '',
    password: '',
  };
}

export function AdminEmailSettings() {
  const { user, loading, error } = useAuth();
  const allowed = hasAdminScope(user, 'email-settings:manage');
  return (
    <div className="admin-page admin-page-narrow">
      <AdminPageHeader
        eyebrow="ADMINISTRATION"
        title="Email settings"
        description="What members can get by email, and how authentication emails and newsletters are delivered."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && user && !allowed && (
        <p className="newsletter-feedback">
          An administrator account with the email-settings:manage permission is required to manage
          email settings.
        </p>
      )}
      {!loading && !error && user && allowed && (
        <div key={user.id}>
          <MemberEmailSettings />
          <EmailSettingsForm
            id="auth"
            title="Authentication emails"
            description="Verification and password recovery emails."
            load={getEmailSettings}
            save={saveEmailSettings}
          />
          <EmailSettingsForm
            id="newsletter"
            title="Newsletters"
            description="Newsletter campaigns and subscription emails."
            load={getNewsletterEmailSettings}
            save={saveNewsletterEmailSettings}
          />
        </div>
      )}
    </div>
  );
}

type EmailSettingsFormProps = {
  id: string;
  title: string;
  description: string;
  load: () => Promise<EmailSettings | NewsletterEmailSettings>;
  save: (values: EmailSettingsValues) => Promise<EmailSettings | NewsletterEmailSettings>;
};

function EmailSettingsForm({ id, title, description, load, save }: EmailSettingsFormProps) {
  const confirm = useConfirmation();
  const [settings, setSettings] = useState<EmailSettings | NewsletterEmailSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    control,
    setError: setFieldError,
    formState: { errors },
  } = useForm<EmailSettingsValues>({
    resolver: zodResolver(emailSettingsSchema),
    defaultValues: {
      from: '',
      apiKey: '',
      provider: 'resend',
      host: '',
      port: 587,
      secure: false,
      username: '',
      password: '',
    },
  });
  const provider = useWatch({ control, name: 'provider' });

  useEffect(() => {
    let active = true;
    load()
      .then((result) => {
        if (!active) return;
        setSettings(result);
        reset(formValues(result));
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Could not load email settings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt, load, reset]);

  async function submit(values: EmailSettingsValues) {
    if (busy || !settings) return;
    let missingCredential = false;
    const requiredCredentials =
      values.provider === 'smtp' ? (['username', 'password'] as const) : (['apiKey'] as const);
    for (const credential of requiredCredentials) {
      if (!canKeepCredential(settings, values.provider, credential) && !values[credential].trim()) {
        setFieldError(credential, {
          type: 'required',
          message: `Enter ${credential === 'apiKey' ? 'an API key' : `an SMTP ${credential}`} to save this configuration.`,
        });
        missingCredential = true;
      }
    }
    if (missingCredential) return;
    setBusy(true);
    setError(null);
    setCancelError(null);
    try {
      const saved = await save(values);
      setSettings(saved);
      reset(formValues(saved));
      toast.success('Email settings saved.');
    } catch (failure) {
      const safeFailure = redactCredentialErrors(failure, values);
      applyServerErrors(safeFailure, fields, setFieldError);
      toast.error(formErrorMessage(safeFailure, 'Could not save email settings.', fields));
      if (id === 'newsletter' && failure instanceof ApiError && failure.status === 409) {
        try {
          setSettings(await load());
        } catch {
          setCancelError(
            'Could not refresh blocking campaigns. Reload this page before trying again.',
          );
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function cancelBlockingCampaign(campaignId: string) {
    if (busy || cancelling) return;
    if (
      !(await confirm({
        message:
          'Cancel remaining deliveries for this campaign? This cannot be undone. Already accepted messages cannot be recalled, and unknown outcomes may already have been delivered and cannot be retried after cancellation.',
        confirmLabel: 'Cancel deliveries',
      }))
    )
      return;
    setCancelling(campaignId);
    setCancelError(null);
    try {
      await cancelCampaign(campaignId);
      toast.success('Cancellation requested.');
      setError(null);
      try {
        setSettings(await load());
      } catch {
        setCancelError(
          'Cancellation was requested, but campaign status could not be refreshed. Reload this page before trying again.',
        );
      }
    } catch (failure) {
      setCancelError(
        failure instanceof Error
          ? failure.message
          : 'Could not cancel remaining deliveries. Please try again.',
      );
      toast.error('Cancellation could not be confirmed. Check the guidance below.');
    } finally {
      setCancelling(null);
    }
  }

  const apiKeySaved = settings ? canKeepCredential(settings, provider, 'apiKey') : false;
  const usernameSaved = settings ? canKeepCredential(settings, provider, 'username') : false;
  const passwordSaved = settings ? canKeepCredential(settings, provider, 'password') : false;
  return (
    <section className="email-settings-section" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{title}</h2>
      <p>{description}</p>
      {loading && <Loading className="newsletter-feedback">Loading email settings…</Loading>}
      {!loading && !settings && (
        <div className="newsletter-feedback">
          <p className="error" role="alert">
            {error}
          </p>
          <button
            className="newsletter-text-button"
            type="button"
            onClick={() => {
              setError(null);
              setLoading(true);
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}
      {!loading && settings && (
        <>
          <div className="email-settings-status" role="status">
            <strong>
              {settings.source === 'saved'
                ? 'Saved settings are in use'
                : settings.source === 'environment'
                  ? 'Using environment settings'
                  : settings.source === 'reconfiguration_required'
                    ? 'Email reconfiguration required'
                    : 'Email is not configured'}
            </strong>
            <p>
              {settings.source === 'saved'
                ? 'Saved settings take precedence over environment settings.'
                : settings.source === 'reconfiguration_required'
                  ? 'Existing settings require reconfiguration. Enter new credentials and save the settings to restore delivery; environment settings will not be used.'
                  : 'If configured, environment settings are used until an administrator saves a configuration.'}
            </p>
          </div>
          {'blockingCampaignIds' in settings && settings.blockingCampaignIds.length > 0 && (
            <div className="email-settings-blockers">
              <h3>Campaigns blocking changes</h3>
              <p>
                Cancel remaining deliveries to change these settings. Cancellation cannot be undone.
                Already accepted messages cannot be recalled; unknown outcomes are retained and
                cannot be retried.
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
                        void cancelBlockingCampaign(campaignId);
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
          <form
            className="newsletter-form email-settings-form"
            onSubmit={handleSubmit(submit)}
            noValidate
          >
            <label>
              Provider
              <select
                {...register('provider')}
                disabled={busy || Boolean(cancelling)}
                aria-invalid={Boolean(errors.provider)}
                aria-describedby={errors.provider ? `${id}-provider-error` : undefined}
              >
                {id === 'newsletter' && <option value="sendgrid">SendGrid</option>}
                <option value="resend">Resend</option>
                <option value="smtp">SMTP</option>
              </select>
              <FormError id={`${id}-provider-error`} message={errors.provider?.message} />
            </label>
            <label>
              Send emails from
              <input
                {...register('from')}
                type="text"
                placeholder="Oasis of Life <info@rccgsouthampton.org>"
                autoComplete="off"
                required
                disabled={busy || Boolean(cancelling)}
                aria-invalid={Boolean(errors.from)}
                aria-describedby={errors.from ? `${id}-from-error` : undefined}
              />
              <FormError id={`${id}-from-error`} message={errors.from?.message} />
            </label>
            {provider === 'smtp' ? (
              <>
                <p>
                  Railway Hobby restricts SMTP connections. Use an HTTPS email provider if SMTP is
                  blocked.
                </p>
                <label>
                  SMTP host
                  <input
                    {...register('host')}
                    autoComplete="off"
                    required
                    disabled={busy || Boolean(cancelling)}
                    aria-invalid={Boolean(errors.host)}
                    aria-describedby={errors.host ? `${id}-host-error` : undefined}
                  />
                  <FormError id={`${id}-host-error`} message={errors.host?.message} />
                </label>
                <label>
                  SMTP port
                  <input
                    {...register('port', { valueAsNumber: true })}
                    type="number"
                    min="1"
                    max="65535"
                    required
                    disabled={busy || Boolean(cancelling)}
                    aria-invalid={Boolean(errors.port)}
                    aria-describedby={errors.port ? `${id}-port-error` : undefined}
                  />
                  <FormError id={`${id}-port-error`} message={errors.port?.message} />
                </label>
                <label>
                  Connection security
                  <select
                    {...register('secure', {
                      setValueAs: (value: string) => value === 'true',
                    })}
                    disabled={busy || Boolean(cancelling)}
                  >
                    <option value="false">STARTTLS</option>
                    <option value="true">Implicit TLS</option>
                  </select>
                </label>
                <label>
                  SMTP username
                  <input
                    {...register('username')}
                    type="password"
                    autoComplete="new-password"
                    required={!usernameSaved}
                    disabled={busy || Boolean(cancelling)}
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={`${id}-username-hint${errors.username ? ` ${id}-username-error` : ''}`}
                  />
                  <span id={`${id}-username-hint`} className="newsletter-hint">
                    {settings.usernameConfigured
                      ? 'Username configured for the current settings. '
                      : 'Username not configured. '}
                    {usernameSaved ? 'Leave blank to keep it.' : 'Enter a new username.'}
                  </span>
                  <FormError id={`${id}-username-error`} message={errors.username?.message} />
                </label>
                <label>
                  SMTP password
                  <input
                    {...register('password')}
                    type="password"
                    autoComplete="new-password"
                    required={!passwordSaved}
                    disabled={busy || Boolean(cancelling)}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={`${id}-password-hint${errors.password ? ` ${id}-password-error` : ''}`}
                  />
                  <span id={`${id}-password-hint`} className="newsletter-hint">
                    {settings.passwordConfigured
                      ? 'Password configured for the current settings. '
                      : 'Password not configured. '}
                    {passwordSaved ? 'Leave blank to keep it.' : 'Enter a new password.'}
                  </span>
                  <FormError id={`${id}-password-error`} message={errors.password?.message} />
                </label>
              </>
            ) : (
              <label>
                {provider === 'resend' ? 'Resend' : 'SendGrid'} API key
                <input
                  {...register('apiKey')}
                  type="password"
                  autoComplete="new-password"
                  required={!apiKeySaved}
                  disabled={busy || Boolean(cancelling)}
                  aria-invalid={Boolean(errors.apiKey)}
                  aria-describedby={
                    errors.apiKey ? `${id}-api-key-hint ${id}-api-key-error` : `${id}-api-key-hint`
                  }
                />
                <span id={`${id}-api-key-hint`} className="newsletter-hint">
                  {settings.apiKeyConfigured
                    ? 'API key configured for the current settings. '
                    : 'API key not configured. '}
                  {apiKeySaved
                    ? 'Leave this blank to keep the saved key, or enter a new one to replace it.'
                    : 'Enter an API key for the selected provider. Environment keys cannot be reused.'}
                </span>
                <FormError id={`${id}-api-key-error`} message={errors.apiKey?.message} />
              </label>
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="btn" type="submit" disabled={busy || Boolean(cancelling)}>
              {busy ? 'Saving…' : `Save ${title.toLowerCase()} settings`}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
