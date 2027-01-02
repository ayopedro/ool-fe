import { LockKeyhole } from 'lucide-react';
import { FormError } from '../../../../common/components/FormError';
import { PASSWORD_HINT } from '../../../../common/auth/formSchemas';
import type { RecoveryState } from '../../usePasswordRecovery';

/** Step three: the new password. */
export function RecoveryPassword({ recovery }: { recovery: RecoveryState }) {
  const { busy, heading, register, errors } = recovery;
  return (
    <>
      <div>
        <h2 ref={heading} tabIndex={-1}>
          Choose a new password
        </h2>
        <p>{PASSWORD_HINT}</p>
      </div>
      <label>
        New password
        <span className="auth-input">
          <LockKeyhole size={20} aria-hidden="true" />
          <input
            placeholder="At least 8 characters, with a letter and a number"
            {...register('password')}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'recovery-password-error' : undefined}
            type="password"
            required
            maxLength={1024}
            autoComplete="new-password"
          />
        </span>
        <FormError id="recovery-password-error" message={errors.password?.message} />
      </label>
      <button className="btn" disabled={busy}>
        {busy ? 'Resetting…' : 'Reset password'}
      </button>
    </>
  );
}
