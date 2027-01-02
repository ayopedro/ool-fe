import { Mail } from 'lucide-react';
import { FormError } from '../../../../common/components/FormError';
import type { RecoveryState } from '../../usePasswordRecovery';

/** Step one: the account’s email address. */
export function RecoveryEmail({ recovery }: { recovery: RecoveryState }) {
  const { busy, heading, register, errors, onHaveCode } = recovery;
  return (
    <>
      <div>
        <h2 ref={heading} tabIndex={-1}>
          Find your account
        </h2>
        <p>Enter your email address to request a recovery code.</p>
      </div>
      <label>
        Email address
        <span className="auth-input">
          <Mail size={20} aria-hidden="true" />
          <input
            {...register('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'recovery-email-error' : undefined}
            type="email"
            required
            maxLength={320}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </span>
        <FormError id="recovery-email-error" message={errors.email?.message} />
      </label>
      <button className="btn" disabled={busy}>
        {busy ? 'Sending…' : 'Send recovery code'}
      </button>
      <button
        className="btn btn-ghost"
        type="button"
        disabled={busy}
        onClick={() => void onHaveCode()}
      >
        I already have a code
      </button>
    </>
  );
}
