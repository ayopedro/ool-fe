import { Link } from 'react-router-dom';
import { ArrowRight, Mail, UserRound } from 'lucide-react';
import { FormError } from '../../../../common/components/FormError';
import type { SignUpState } from '../../useSignUp';

/** Step one: name, email and agreeing to the terms. Verifying only asks for the email. */
export function SignUpDetails({ signUp }: { signUp: SignUpState }) {
  const { verifyOnly, busy, form } = signUp;
  const { register, watch } = form;
  // New accounts agree to the terms before going on; verifying an email doesn't ask.
  const agreed = verifyOnly || watch('acceptTerms');
  const { errors } = form.formState;
  return (
    <>
      {!verifyOnly && (
        <>
          <label>
            First name
            <span className="auth-input">
              <UserRound size={20} aria-hidden="true" />
              <input
                {...register('firstName')}
                aria-invalid={Boolean(errors.firstName)}
                aria-describedby={errors.firstName ? 'signup-first-name-error' : undefined}
                required
                maxLength={100}
                autoComplete="given-name"
                placeholder="e.g. Thomas"
              />
            </span>
            <FormError id="signup-first-name-error" message={errors.firstName?.message} />
          </label>
          <label>
            Last name
            <span className="auth-input">
              <UserRound size={20} aria-hidden="true" />
              <input
                {...register('lastName')}
                aria-invalid={Boolean(errors.lastName)}
                aria-describedby={errors.lastName ? 'signup-last-name-error' : undefined}
                required
                maxLength={100}
                autoComplete="family-name"
                placeholder="e.g. Didymus"
              />
            </span>
            <FormError id="signup-last-name-error" message={errors.lastName?.message} />
          </label>
        </>
      )}
      <label>
        Email address
        <span className="auth-input">
          <Mail size={20} aria-hidden="true" />
          <input
            {...register('email')}
            type="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
            required
            maxLength={320}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </span>
        <FormError id="signup-email-error" message={errors.email?.message} />
      </label>
      {!verifyOnly && (
        <div className="signup-terms">
          <label>
            <input
              type="checkbox"
              {...register('acceptTerms')}
              aria-invalid={Boolean(errors.acceptTerms)}
              aria-describedby={errors.acceptTerms ? 'signup-terms-error' : undefined}
            />{' '}
            <span>
              I&rsquo;m 15 or older and I agree to the{' '}
              <Link to="/terms" target="_blank">
                terms of use
              </Link>
              , including the community guidelines, and I have read the{' '}
              <Link to="/privacy" target="_blank">
                privacy policy
              </Link>
              .
            </span>
          </label>
          <FormError id="signup-terms-error" message={errors.acceptTerms?.message} />
        </div>
      )}
      <button className="btn is-icon-end" disabled={busy || !agreed}>
        {busy ? 'Sending…' : 'Continue'} <ArrowRight size={16} aria-hidden="true" />
      </button>
    </>
  );
}
