import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, PartyPopper } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../common/auth/useAuth';
import { newPasswordField, PASSWORD_HINT } from '../../../common/auth/formSchemas';
import { AuthWelcome } from '../components/AuthWelcome';
import { Loading } from '../../../common/components/Loading';
import { acceptInvite } from '../../../common/newcomers/api/newcomers';
import { errorMessage } from '../../../common/lib/errors';
import './Login.css';
import { useInvite } from '../queries';

/** The link in an invitation email: choose a password, then go straight to finishing the profile. */
export function Welcome() {
  const { token = '' } = useParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  // A broken or used link won't start working, so don't retry.
  const { data: invite, error: problem } = useInvite(token);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
      setError(errorMessage(failure, 'Your password could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  const current = invite;
  return (
    <div className="auth">
      <AuthWelcome
        title="Welcome to the family."
        body="Your church family is glad you&rsquo;re here. Finish your profile to join groups, share prayer requests and stay connected."
      />
      <form
        className="auth-card"
        onSubmit={(event) => {
          void submit(event);
        }}
        noValidate
      >
        <Link to="/" className="auth-back">
          <ArrowLeft size={16} aria-hidden="true" /> Back to website
        </Link>
        <div className="auth-heading">
          <span className="auth-heading-icon">
            <PartyPopper size={24} aria-hidden="true" />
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
                <LockKeyhole size={20} aria-hidden="true" />
                <input
                  placeholder="At least 8 characters, with a letter and a number"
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
                    <EyeOff size={20} aria-hidden="true" />
                  ) : (
                    <Eye size={20} aria-hidden="true" />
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
                <LockKeyhole size={20} aria-hidden="true" />
                <input
                  placeholder="Type it again"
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
