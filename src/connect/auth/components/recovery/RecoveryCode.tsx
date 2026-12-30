import { Controller } from 'react-hook-form';
import { ArrowLeft } from 'lucide-react';
import { FormError } from '../../../../common/components/FormError';
import { CodeInput } from '../CodeInput';
import { ResendCode } from '../ResendCode';
import type { RecoveryState } from '../../usePasswordRecovery';

/** Step two: the code emailed to them. */
export function RecoveryCode({ recovery }: { recovery: RecoveryState }) {
  const { busy, heading, email, control, errors, resend, setStep } = recovery;
  return (
    <>
      <div>
        <h2 ref={heading} tabIndex={-1}>
          Enter a recovery code
        </h2>
        <p>If eligible, a code has been sent to {email.trim()}.</p>
      </div>
      <Controller
        control={control}
        name="code"
        render={({ field }) => (
          <CodeInput
            label="Recovery code"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            invalid={Boolean(errors.code)}
            describedBy={errors.code ? 'recovery-code-error' : undefined}
            autoFocus
          />
        )}
      />
      <FormError id="recovery-code-error" message={errors.code?.message} />
      <button className="btn" disabled={busy}>
        {busy ? 'Verifying…' : 'Verify code'}
      </button>
      <ResendCode busy={busy} resendIn={recovery.resendIn} onResend={resend} />
      <button className="signup-back" type="button" disabled={busy} onClick={() => setStep(1)}>
        <ArrowLeft size={16} aria-hidden="true" /> Back to email
      </button>
    </>
  );
}
