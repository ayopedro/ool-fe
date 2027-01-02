import { LockKeyhole } from 'lucide-react';
import { FormError } from '../../../../common/components/FormError';
import { PASSWORD_HINT } from '../../../../common/auth/formSchemas';
import type { SignUpState } from '../../useSignUp';

/** Step three: choosing a password. */
export function SignUpPassword({ signUp }: { signUp: SignUpState }) {
  const { busy, form, stepHeading } = signUp;
  const { errors } = form.formState;
  return (
    <>
      <div>
        <h2 ref={stepHeading} tabIndex={-1}>
          Create a password
        </h2>
        <p>{PASSWORD_HINT}</p>
      </div>
      <label>
        Password
        <span className="auth-input">
          <LockKeyhole size={20} aria-hidden="true" />
          <input
            placeholder="At least 8 characters, with a letter and a number"
            {...form.register('password')}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'signup-password-error' : undefined}
            type="password"
            required
            maxLength={1024}
            autoComplete="new-password"
          />
        </span>
        <FormError id="signup-password-error" message={errors.password?.message} />
      </label>
      <button className="btn" disabled={busy}>
        {busy ? 'Creating account…' : 'Create account'}
      </button>
    </>
  );
}
