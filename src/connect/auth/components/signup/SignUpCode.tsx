import { Controller } from 'react-hook-form';
import { ArrowLeft } from 'lucide-react';
import { FormError } from '../../../../common/components/FormError';
import type { SignUpState } from '../../useSignUp';
import { CodeInput } from '../CodeInput';

/** Step two: the code emailed to them. */
export function SignUpCode({ signUp }: { signUp: SignUpState }) {
  const { busy, form, email, stepHeading } = signUp;
  const { errors } = form.formState;
  return (
    <>
      <div>
        <h2 ref={stepHeading} tabIndex={-1}>
          Verify your email
        </h2>
        <p>If eligible, a code has been sent to {email.trim()}.</p>
      </div>
      <Controller
        control={form.control}
        name="code"
        render={({ field }) => (
          <CodeInput
            label="Verification code"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            invalid={Boolean(errors.code)}
            describedBy={errors.code ? 'signup-code-error' : undefined}
            autoFocus
          />
        )}
      />
      <FormError id="signup-code-error" message={errors.code?.message} />
      <button className="btn" disabled={busy}>
        {busy ? 'Verifying…' : 'Verify code'}
      </button>
      <button className="signup-back" type="button" disabled={busy} onClick={signUp.resend}>
        Resend code
      </button>
      <button
        className="signup-back"
        type="button"
        disabled={busy}
        onClick={() => signUp.setStep(1)}
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back to details
      </button>
    </>
  );
}
