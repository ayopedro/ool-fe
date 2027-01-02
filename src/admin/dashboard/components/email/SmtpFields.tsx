import { FormError } from '../../../../common/components/FormError';
import type { EmailSettingsFormState } from '../../useEmailSettingsForm';
import { CredentialField } from './CredentialField';

/** Host, port, security and sign-in for an SMTP server. */
export function SmtpFields({ state }: { state: EmailSettingsFormState }) {
  const { id, form, locked, settings } = state;
  const { errors } = form.formState;
  return (
    <>
      <p>
        Railway Hobby restricts SMTP connections. Use an HTTPS email provider if SMTP is blocked.
      </p>
      <label>
        SMTP host
        <input
          placeholder="e.g. smtp.example.com"
          {...form.register('host')}
          autoComplete="off"
          required
          disabled={locked}
          aria-invalid={Boolean(errors.host)}
          aria-describedby={errors.host ? `${id}-host-error` : undefined}
        />
        <FormError id={`${id}-host-error`} message={errors.host?.message} />
      </label>
      <label>
        SMTP port
        <input
          placeholder="e.g. 587"
          {...form.register('port', { valueAsNumber: true })}
          type="number"
          min="1"
          max="65535"
          required
          disabled={locked}
          aria-invalid={Boolean(errors.port)}
          aria-describedby={errors.port ? `${id}-port-error` : undefined}
        />
        <FormError id={`${id}-port-error`} message={errors.port?.message} />
      </label>
      <label>
        Connection security
        <select
          {...form.register('secure', { setValueAs: (value: string) => value === 'true' })}
          disabled={locked}
        >
          <option value="false">STARTTLS</option>
          <option value="true">Implicit TLS</option>
        </select>
      </label>
      <CredentialField
        state={state}
        name="username"
        label="SMTP username"
        noun="Username"
        slug="username"
        configured={Boolean(settings?.usernameConfigured)}
        keepHint="Leave blank to keep it."
        newHint="Enter a new username."
      />
      <CredentialField
        state={state}
        name="password"
        label="SMTP password"
        noun="Password"
        slug="password"
        configured={Boolean(settings?.passwordConfigured)}
        keepHint="Leave blank to keep it."
        newHint="Enter a new password."
      />
    </>
  );
}
