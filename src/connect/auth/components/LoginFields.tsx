import { useState } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { FormError } from '../../../common/components/FormError';

type Values = { email: string; password: string };
type Props = { register: UseFormRegister<Values>; errors: FieldErrors<Values> };

/** Email and password, with a button to show the password. */
export function LoginFields({ register, errors }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <>
      <label>
        Email address
        <span className="auth-input">
          <Mail size={18} aria-hidden="true" />
          <input
            {...register('email')}
            type="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            required
            maxLength={320}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </span>
        <FormError id="login-email-error" message={errors.email?.message} />
      </label>
      <label>
        Password
        <span className="auth-input">
          <LockKeyhole size={18} aria-hidden="true" />
          <input
            {...register('password')}
            type={showPassword ? 'text' : 'password'}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            required
            maxLength={1024}
            autoComplete="current-password"
            placeholder="Your password"
          />
          <button
            className="auth-reveal"
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((value) => !value)}
          >
            {showPassword ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        </span>
        <FormError id="login-password-error" message={errors.password?.message} />
      </label>
    </>
  );
}
