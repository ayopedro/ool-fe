import { FormError } from '../../../../common/components/FormError';
import { SES_REGIONS } from '../../../auth/sesSettings';
import type { EmailSettingsFormState } from '../../useEmailSettingsForm';
import { CredentialField } from './CredentialField';

/** Region and IAM access key for Amazon SES, which sends over HTTPS rather than SMTP. */
export function SesFields({ state }: { state: EmailSettingsFormState }) {
  const { id, form, locked, settings } = state;
  const { errors } = form.formState;
  return (
    <>
      <p className="newsletter-hint">
        Use an IAM user that may only send email (the <code>ses:SendEmail</code> and{' '}
        <code>ses:SendRawEmail</code> permissions). The sender’s domain must be verified in SES.
      </p>
      <label>
        AWS region
        <select
          {...form.register('region')}
          disabled={locked}
          aria-invalid={Boolean(errors.region)}
          aria-describedby={errors.region ? `${id}-region-error` : undefined}
        >
          {SES_REGIONS.map((region) => (
            <option key={region.value} value={region.value}>
              {region.label} ({region.value})
            </option>
          ))}
        </select>
        <FormError id={`${id}-region-error`} message={errors.region?.message} />
      </label>
      <CredentialField
        state={state}
        name="accessKeyId"
        label="Access key ID"
        noun="Access key ID"
        slug="access-key-id"
        configured={Boolean(settings?.accessKeyIdConfigured)}
        keepHint="Leave blank to keep it."
        newHint="Enter the IAM user’s access key ID."
      />
      <CredentialField
        state={state}
        name="secretAccessKey"
        label="Secret access key"
        noun="Secret access key"
        slug="secret-access-key"
        configured={Boolean(settings?.secretAccessKeyConfigured)}
        keepHint="Leave blank to keep it."
        newHint="Enter the IAM user’s secret access key."
      />
    </>
  );
}
