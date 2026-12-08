import { useEffect, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LockKeyhole, Mail } from 'lucide-react';
import { authRequest } from '../auth/api';
import { useAuth } from '../auth/useAuth';
import {
  codeField,
  emailField,
  newPasswordField,
  PASSWORD_CHANGED_NOTICE,
  PASSWORD_HINT,
} from '../auth/formSchemas';
import { applyServerErrors, formErrorMessage } from '../auth/formErrors';
import { FormError } from '../components/FormError';
import './Login.css';
import './SignUp.css';
import { AuthWelcome } from '../components/AuthWelcome';
import { CodeInput } from '../components/CodeInput';

export function PasswordRecovery() {
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const schema = z.object({
    email: step === 1 ? emailField : z.string(),
    code: step === 2 ? codeField : z.string(),
    password: step === 3 ? newPasswordField : z.string(),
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
    defaultValues: { email: '', code: '', password: '' },
  });
  const email = useWatch({ control, name: 'email' });
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const initial = useRef(true);

  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  async function submit({ email, code, password }: Values) {
    if (busy) return;
    setBusy(true);
    try {
      if (step === 1) {
        await authRequest('password/forgot', { email: email.trim() });
        setStep(2);
      } else if (step === 2) {
        const result = await authRequest<{ token: string }>('password/verify', {
          email: email.trim(),
          code,
        });
        setToken(result.token);
        setStep(3);
      } else {
        await authRequest('password/reset', { token, password });
        // The API ends every session for this account, including this device's.
        if (user?.email.toLowerCase() === email.trim().toLowerCase()) clearSession();
        setToken('');
        setValue('password', '');
        navigate('/login', {
          replace: true,
          state: { notice: PASSWORD_CHANGED_NOTICE },
        });
      }
    } catch (failure) {
      const fields: (keyof Values)[] =
        step === 1 ? ['email'] : step === 2 ? ['code'] : ['password'];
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
      await authRequest('password/forgot', { email: email.trim() });
      toast.success('If this email is eligible, a recovery code will be sent.');
    } catch (failure) {
      toast.error(
        failure instanceof Error ? failure.message : 'Could not request a code. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <AuthWelcome
        title="Let’s get you back in."
        body="Reset your password and reconnect with your church family."
      />
      <main className="auth-card signup-card">
        <Link to="/login" className="auth-back">
          <ArrowLeft size={17} aria-hidden="true" /> Back to sign in
        </Link>
        <div className="auth-heading">
          <span className="auth-heading-icon">
            <LockKeyhole size={23} aria-hidden="true" />
          </span>
          <h1>Reset your password</h1>
          <p>We’ll help you get back into your account.</p>
        </div>
        <form className="signup-step" onSubmit={handleSubmit(submit)} noValidate>
          {step === 1 ? (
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
                  <Mail size={18} aria-hidden="true" />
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
            </>
          ) : step === 2 ? (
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
              <button className="signup-back" type="button" disabled={busy} onClick={resend}>
                Resend code
              </button>
              <button
                className="signup-back"
                type="button"
                disabled={busy}
                onClick={() => setStep(1)}
              >
                <ArrowLeft size={16} aria-hidden="true" /> Back to email
              </button>
            </>
          ) : (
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
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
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
          )}
        </form>
      </main>
    </div>
  );
}
