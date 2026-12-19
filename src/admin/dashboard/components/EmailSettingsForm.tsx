import type {
  EmailSettings,
  EmailSettingsValues,
  NewsletterEmailSettings,
} from '../../auth/emailSettings';
import { Loading } from '../../../common/components/Loading';
import { FormError } from '../../../common/components/FormError';
import { useEmailSettingsForm } from '../useEmailSettingsForm';
import { EmailSettingsStatus } from './email/EmailSettingsStatus';
import { SmtpFields } from './email/SmtpFields';
import { SesFields } from './email/SesFields';
import { CredentialField } from './email/CredentialField';

export type EmailSettingsFormProps = {
  id: string;
  title: string;
  description: string;
  load: () => Promise<EmailSettings | NewsletterEmailSettings>;
  save: (values: EmailSettingsValues) => Promise<EmailSettings | NewsletterEmailSettings>;
};

export function EmailSettingsForm({ id, title, description, load, save }: EmailSettingsFormProps) {
  const state = useEmailSettingsForm(id, load, save);
  const { settings, error, loading, form, provider, busy, locked } = state;
  const { errors } = form.formState;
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
          <button className="newsletter-text-button" type="button" onClick={state.reload}>
            Try again
          </button>
        </div>
      )}
      {!loading && settings && (
        <>
          <EmailSettingsStatus state={state} />
          <form
            className="newsletter-form email-settings-form"
            onSubmit={form.handleSubmit(state.submit)}
            noValidate
          >
            <label>
              Provider
              <select
                {...form.register('provider')}
                disabled={locked}
                aria-invalid={Boolean(errors.provider)}
                aria-describedby={errors.provider ? `${id}-provider-error` : undefined}
              >
                {id === 'newsletter' && <option value="sendgrid">SendGrid</option>}
                <option value="resend">Resend</option>
                <option value="ses">Amazon SES</option>
                <option value="smtp">SMTP</option>
              </select>
              <FormError id={`${id}-provider-error`} message={errors.provider?.message} />
            </label>
            <label>
              Send emails from
              <input
                {...form.register('from')}
                type="text"
                placeholder="Oasis of Life <info@rccgsouthampton.org>"
                autoComplete="off"
                required
                disabled={locked}
                aria-invalid={Boolean(errors.from)}
                aria-describedby={errors.from ? `${id}-from-error` : undefined}
              />
              <FormError id={`${id}-from-error`} message={errors.from?.message} />
            </label>
            {provider === 'smtp' ? (
              <SmtpFields state={state} />
            ) : provider === 'ses' ? (
              <SesFields state={state} />
            ) : (
              <CredentialField
                state={state}
                name="apiKey"
                label={`${provider === 'resend' ? 'Resend' : 'SendGrid'} API key`}
                noun="API key"
                slug="api-key"
                configured={Boolean(settings.apiKeyConfigured)}
                keepHint="Leave this blank to keep the saved key, or enter a new one to replace it."
                newHint="Enter an API key for the selected provider. Environment keys cannot be reused."
              />
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="btn" type="submit" disabled={locked}>
              {busy ? 'Saving…' : `Save ${title.toLowerCase()} settings`}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
