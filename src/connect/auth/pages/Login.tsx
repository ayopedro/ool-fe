import { useLayoutEffect, useRef, useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, UsersRound } from 'lucide-react';
import { gsap } from 'gsap';
import { useAuth } from '../../../common/auth/useAuth';
import { isAdmin } from '../../../common/auth/permissions';
import { GoogleSignIn } from '../components/GoogleSignIn';
import { googleSignInEnabled } from '../googleConfig';
import { emailField } from '../../../common/auth/formSchemas';
import { loginNotice, loginReturnTo } from '../loginState';
import { applyServerErrors, formErrorMessage } from '../../../common/auth/formErrors';
import { LoginFields } from '../components/LoginFields';
import './Login.css';
import { AuthWelcome } from '../components/AuthWelcome';
import { errorMessage } from '../../../common/lib/errors';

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
  const returnTo = loginReturnTo(location.state);
  const notice = loginNotice(location.state);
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
          y: 8,
          duration: 0.45,
          stagger: 0.05,
          ease: 'expo.out',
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
          <ArrowLeft size={16} aria-hidden="true" /> Back to website
        </Link>
        <div className="auth-heading">
          <span className="auth-heading-icon">
            <UsersRound size={24} aria-hidden="true" />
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
            <LoginFields register={register} errors={errors} />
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
