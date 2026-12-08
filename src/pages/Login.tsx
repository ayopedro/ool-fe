import { useLayoutEffect, useRef, useState } from 'react';
import { Loading } from '../components/Loading';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UsersRound } from 'lucide-react';
import { gsap } from 'gsap';
import { useAuth } from '../auth/useAuth';
import { isAdmin } from '../auth/permissions';
import { GoogleSignIn } from '../auth/GoogleSignIn';
import { googleSignInEnabled } from '../auth/googleConfig';
import { emailField, PASSWORD_CHANGED_NOTICE } from '../auth/formSchemas';
import { applyServerErrors, formErrorMessage } from '../auth/formErrors';
import { FormError } from '../components/FormError';
import './Login.css';
import { AuthWelcome } from '../components/AuthWelcome';
import { errorMessage } from '../lib/errors';

const schema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password.').max(1024),
});
type LoginValues = z.infer<typeof schema>;

export function Login() {
  const card = useRef<HTMLFormElement>(null);
  const { login, user, loading, error: sessionError, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state: unknown = location.state;
  const returnTo =
    state &&
    typeof state === 'object' &&
    'returnTo' in state &&
    typeof state.returnTo === 'string' &&
    (/^\/(?:fellowships|groups|quiz)\/[^/?#]+$/.test(state.returnTo) ||
      /^\/portal\/bible(?:\/[A-Za-z0-9]+\.[0-9A-Za-z]+(?:\.[0-9-]+)?)?$/.test(state.returnTo) ||
      [
        '/admin',
        '/admin/members',
        '/admin/events',
        '/admin/departments',
        '/admin/email-settings',
        '/admin/announcements',
        '/admin/newsletter',
        '/admin/fellowship-manual',
        '/admin/sunday-school/manual',
        '/admin/access',
        '/admin/audit',
        '/admin/homepage',
        '/admin/groups',
        '/portal',
        '/portal/notifications',
        '/portal/profile',
        '/portal/delete-account',
        '/portal/people',
        '/portal/community',
        '/portal/counselling',
        '/portal/testimony',
        '/admin/testimonies',
        '/portal/groups',
        '/portal/departments',
        '/portal/fellowships',
        '/portal/prayer-wall',
        '/portal/recognition-feedback',
        '/portal/celebrations',
        '/portal/calendar',
        '/portal/sunday-school',
        '/portal/trivia',
        '/admin/trivia',
        '/admin/quizzes',
        '/portal/ask',
        '/portal/question-bank',
        '/admin/question-bank',
        '/help-bank',
        '/help-bank/offer',
        '/help-bank/request',
        '/help-bank/activity',
        '/admin/help-bank',
      ].includes(state.returnTo))
      ? state.returnTo
      : undefined;
  const notice =
    state &&
    typeof state === 'object' &&
    'notice' in state &&
    state.notice === PASSWORD_CHANGED_NOTICE
      ? state.notice
      : undefined;
  const {
    register,
    handleSubmit,
    setError: setFieldError,
    resetField,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit({ email, password }: LoginValues) {
    if (busy) return;
    setBusy(true);
    try {
      const signedIn = await login(email.trim(), password);
      resetField('password');
      toast.success('Signed in successfully.');
      navigate(returnTo ?? (isAdmin(signedIn) ? '/admin' : '/portal'));
    } catch (failure) {
      applyServerErrors(failure, ['email', 'password'], setFieldError);
      toast.error(
        formErrorMessage(failure, 'Could not sign in. Please try again.', ['email', 'password']),
      );
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      await logout();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not sign out. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.auth-card > :not(:disabled)', {
          opacity: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: 'power3.out',
        });
      });
    }, card);
    return () => ctx.revert();
  }, []);

  return (
    <div className="auth">
      <AuthWelcome
        title="A community to call home."
        body="Stay close to the people and moments that make this community home."
      />
      <form className="auth-card" ref={card} onSubmit={handleSubmit(submit)} noValidate>
        <Link to="/" className="auth-back">
          <ArrowLeft size={17} aria-hidden="true" /> Back to website
        </Link>
        <div className="auth-heading">
          <span className="auth-heading-icon">
            <UsersRound size={23} aria-hidden="true" />
          </span>
          <h1>Welcome back</h1>
          <p>Your church family is right here.</p>
        </div>
        {sessionError && (
          <p className="auth-notice" role="alert">
            {sessionError}
          </p>
        )}
        {notice && !user && (
          <p className="auth-notice auth-notice-success" role="status">
            {notice}
          </p>
        )}
        {loading ? (
          <Loading>Checking your session…</Loading>
        ) : user ? (
          <>
            <p>Signed in as {user.email}.</p>
            <Link className="btn" to={returnTo ?? (isAdmin(user) ? '/admin' : '/portal')}>
              {returnTo ? 'Continue' : 'Continue to your workspace'}
            </Link>
            <button type="button" className="auth-google" disabled={busy} onClick={signOut}>
              {busy ? 'Signing out…' : 'Sign out'}
            </button>
          </>
        ) : (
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
            <p className="auth-preview-link auth-forgot">
              <Link to="/forgot-password">Forgot password?</Link>
            </p>
            <button className="btn" type="submit" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            {googleSignInEnabled && (
              <>
                <div className="auth-separator">
                  <span>or</span>
                </div>
                <GoogleSignIn returnTo={returnTo} />
              </>
            )}
            <p className="auth-preview-link auth-follow-up">
              New here? <Link to="/signup">Create an account</Link>
            </p>
            <p className="auth-preview-link">
              Need to verify your email? <Link to="/signup?verify=1">Request a code</Link>
            </p>
          </>
        )}
      </form>
    </div>
  );
}
