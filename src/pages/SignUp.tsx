import { useEffect, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { authRequest } from '../auth/api';
import { GoogleSignIn } from '../auth/GoogleSignIn';
import { googleSignInEnabled } from '../auth/googleConfig';
import { useAuth } from '../auth/useAuth';
import {
  codeField,
  emailField,
  firstNameField,
  lastNameField,
  newPasswordField,
  PASSWORD_HINT,
} from '../auth/formSchemas';
import { applyServerErrors, formErrorMessage } from '../auth/formErrors';
import { FormError } from '../components/FormError';
import './Login.css';
import './SignUp.css';
import { AuthWelcome } from '../components/AuthWelcome';
import { CodeInput } from '../components/CodeInput';
import { errorMessage } from '../lib/errors';

export function SignUp() {
  const { user, loading } = useAuth();
  const [params] = useSearchParams();
  const verifyOnly = params.get('verify') === '1';
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const schema = z.object({
    firstName: step === 1 && !verifyOnly ? firstNameField : z.string(),
    lastName: step === 1 && !verifyOnly ? lastNameField : z.string(),
    email: step === 1 ? emailField : z.string(),
    code: step === 2 ? codeField : z.string(),
    password: step === 3 ? newPasswordField : z.string(),
    acceptTerms:
      step === 1 && !verifyOnly
        ? z.boolean().refine(Boolean, 'Please agree to the terms of use to continue')
        : z.boolean(),
  });
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError: setFieldError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: params.get('email')?.trim().slice(0, 320) ?? '',
      code: '',
      password: '',
      acceptTerms: false,
    },
  });
  const email = useWatch({ control, name: 'email' });
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [completion, setCompletion] = useState<'verified' | 'created'>('verified');
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    stepHeading.current?.focus();
  }, [step]);

  async function submit({ firstName, lastName, email, code, password, acceptTerms }: Values) {
    if (busy) return;
    setBusy(true);
    try {
      if (step === 1) {
        if (verifyOnly) {
          await authRequest('email-verification/request', { email: email.trim() });
        } else {
          await authRequest('signup', {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            acceptTerms,
          });
        }
        setStep(2);
      } else if (step === 2) {
        const result = await authRequest<{ token: string } | null>('email-verification/confirm', {
          email: email.trim(),
          code,
        });
        if (result?.token) {
          setToken(result.token);
          setStep(3);
        } else {
          setCompletion('verified');
          toast.success('Your email is verified.');
          setStep(4);
        }
      } else if (step === 3) {
        await authRequest('signup/complete', { token, password });
        setValue('password', '');
        setToken('');
        setCompletion('created');
        toast.success('Your account is ready.');
        setStep(4);
      }
    } catch (failure) {
      const fields: (keyof Values)[] =
        step === 1
          ? verifyOnly
            ? ['email']
            : ['firstName', 'lastName', 'email', 'acceptTerms']
          : step === 2
            ? ['code']
            : ['password'];
      applyServerErrors(failure, fields, setFieldError);
      toast.error(formErrorMessage(failure, 'Something went wrong. Please try again.', fields));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (busy) return;
    setBusy(true);
    try {
      await authRequest('email-verification/request', { email: email.trim() });
      toast.success('If this email is eligible, a verification code will be sent.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not request a code. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <AuthWelcome
        title="There’s room for you here."
        body="One account to stay connected with your church family."
      />
      <main className="auth-card signup-card">
        <Link to="/login" className="auth-back">
          <ArrowLeft size={17} aria-hidden="true" /> Back to sign in
        </Link>
        <div className="auth-heading">
          <span className="auth-heading-icon">
            {step === 4 ? (
              <CheckCircle2 size={23} aria-hidden="true" />
            ) : (
              <UserRound size={23} aria-hidden="true" />
            )}
          </span>
          <h1>
            {step === 4
              ? completion === 'created'
                ? 'Your account is ready'
                : 'Email verified'
              : verifyOnly
                ? 'Verify your email'
                : 'Create an account'}
          </h1>
          <p>
            {step === 4
              ? 'Sign in to connect with your church community.'
              : 'Join your church community.'}
          </p>
        </div>
        {step === 1 && !verifyOnly && !loading && !user && googleSignInEnabled && (
          <>
            <GoogleSignIn />
            <div className="auth-separator">
              <span>or use email</span>
            </div>
          </>
        )}
        <form className="signup-step" onSubmit={handleSubmit(submit)} noValidate>
          {step === 1 ? (
            <>
              {!verifyOnly && (
                <>
                  <label>
                    First name
                    <span className="auth-input">
                      <UserRound size={18} aria-hidden="true" />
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
                      <UserRound size={18} aria-hidden="true" />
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
                  <Mail size={18} aria-hidden="true" />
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
                      I agree to the{' '}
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
              <button className="btn" disabled={busy}>
                {busy ? 'Sending…' : 'Continue'} <ArrowRight size={17} aria-hidden="true" />
              </button>
            </>
          ) : step === 2 ? (
            <>
              <div>
                <h2 ref={stepHeading} tabIndex={-1}>
                  Verify your email
                </h2>
                <p>If eligible, a code has been sent to {email.trim()}.</p>
              </div>
              <Controller
                control={control}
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
              <button className="signup-back" type="button" disabled={busy} onClick={resend}>
                Resend code
              </button>
              <button
                className="signup-back"
                type="button"
                disabled={busy}
                onClick={() => setStep(1)}
              >
                <ArrowLeft size={16} aria-hidden="true" /> Back to details
              </button>
            </>
          ) : step === 3 ? (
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
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    {...register('password')}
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
          ) : (
            <div className="signup-complete">
              <h2 ref={stepHeading} tabIndex={-1}>
                Ready for the next step
              </h2>
              <p>Use your email and password to sign in.</p>
              <Link className="btn" to="/login">
                Sign in <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          )}
        </form>
        {step !== 4 && (
          <p className="auth-preview-link auth-follow-up">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        )}
      </main>
    </div>
  );
}
