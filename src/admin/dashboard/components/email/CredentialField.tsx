import { FormError } from '../../../../common/components/FormError';
import type { Credential } from '../../../auth/emailSettings';
import type { EmailSettingsFormState } from '../../useEmailSettingsForm';

type Props = {
  state: EmailSettingsFormState;
  name: Credential;
  label: string;
  /** How the hint names it, such as "API key". */
  noun: string;
  /** Used in element ids. */
  slug: string;
  /** Whether one is set for the settings in use. */
  configured: boolean;
  /** What the hint says about the saved value: whether it can be kept, and what else to enter. */
  keepHint: string;
  newHint: string;
};

/** A secret the server never sends back: blank keeps the saved one where it can be kept. */
export function CredentialField({
  state,
  name,
  label,
  noun,
  slug,
  configured,
  keepHint,
  newHint,
}: Props) {
  const { id, form, locked, saved } = state;
  const error = form.formState.errors[name];
  const hintId = `${id}-${slug}-hint`;
  const errorId = `${id}-${slug}-error`;
  return (
    <label>
      {label}
      <input
        placeholder={saved[name] ? 'Leave blank to keep the saved one' : noun}
        {...form.register(name)}
        type="password"
        autoComplete="new-password"
        required={!saved[name]}
        disabled={locked}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${hintId} ${errorId}` : hintId}
      />
      <span id={hintId} className="newsletter-hint">
        {configured ? `${noun} configured for the current settings. ` : `${noun} not configured. `}
        {saved[name] ? keepHint : newHint}
      </span>
      <FormError id={errorId} message={error?.message} />
    </label>
  );
}
