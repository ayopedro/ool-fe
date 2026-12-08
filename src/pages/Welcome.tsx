import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, PartyPopper } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../auth/useAuth';
import { newPasswordField, PASSWORD_HINT } from '../auth/formSchemas';
import { AuthWelcome } from '../components/AuthWelcome';
import { Loading } from '../components/Loading';
import { acceptInvite, describeInvite } from '../newcomers/api';
import './Login.css';

/** The link in an invitation email: choose a password, then go straight to finishing the profile. */
export function Welcome() {
  const { token = '' } = useParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [invite, setInvite] = useState<{
    token: string;
    email: string;
    firstName: string | null;
  } | null>(null);
  const [failed, setFailed] = useState<{ token: string; message: string } | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    describeInvite(token)
      .then((value) => {
        if (active) setInvite({ token, ...value });
      })
      .catch((failure: unknown) => {
        if (active)
          setFailed({
            token,
            message: failure instanceof Error ? failure.message : 'This link isn’t working.',
          });
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !invite) return;
    const parsed = newPasswordField.safeParse(password);
    if (!parsed.success) {
      setError(PASSWORD_HINT);
      return;
    }
    if (password !== confirm) {
      setError('The passwords don’t match.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { email } = await acceptInvite(token, password);
      await login(email, password);
      toast.success('Your account is ready. Welcome!');
      navigate('/portal/profile', { replace: true });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Your password could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  const current = invite?.token === token ? invite : null;
  const problem = failed?.token === token ? failed.message : null;
  return (
    <div className="auth">
      <AuthWelcome
        title="Welcome to the family."
        body="Your church family is glad you’re here. Finish your profile to join groups, share prayer requests and stay connected."
      />
      <form
        className="auth-card"
        onSubmit={(event) => {
          void submit(event);
        }}
        noValidate
      >
        <Link to="/" className="auth-back">
          <ArrowLeft size={17} aria-hidden="true" /> Back to website
        </Link>
        <div className="auth-heading">
          <span className="auth-heading-icon">
            <PartyPopper size={23} aria-hidden="true" />
          </span>
          <h1>{current?.firstName ? `Welcome, ${current.firstName}!` : 'Welcome!'}</h1>
          <p>Choose a password to finish setting up your account.</p>
        </div>
        {problem ? (
          <>
            <p className="auth-notice" role="alert">
              {problem}
            </p>
            <Link className="btn" to="/forgot-password">
              Reset my password
            </Link>
            <p className="auth-preview-link">
              Already set up? <Link to="/login">Sign in</Link>
            </p>
          </>
        ) : !current ? (
          <Loading>Checking your link…</Loading>
        ) : (
          <>
            <label>
              Email address
              <span className="auth-input">
                <input value={current.email} readOnly />
              </span>
            </label>
            <label>
              New password
              <span className="auth-input">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                  maxLength={1024}
                  aria-describedby="welcome-password-hint"
                />
                <button
                  className="auth-reveal"
                  type="button"
                  aria-label={show ? 'Hide password' : 'Show password'}
                  aria-pressed={show}
                  onClick={() => setShow((value) => !value)}
                >
                  {show ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </span>
              <span id="welcome-password-hint" className="auth-hint">
                {PASSWORD_HINT}
              </span>
            </label>
            <label>
              Confirm password
              <span className="auth-input">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  type={show ? 'text' : 'password'}
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  autoComplete="new-password"
                  required
                  maxLength={1024}
                />
              </span>
            </label>
            {error && (
              <p className="auth-notice" role="alert">
                {error}
              </p>
            )}
            <button className="btn" type="submit" disabled={busy}>
              {busy ? 'Setting up…' : 'Finish my account'}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
