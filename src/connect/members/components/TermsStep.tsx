import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Check } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { errorMessage } from '../../../common/lib/errors';
import './WelcomeStep.css';

const RULES = [
  'Be kind, and speak to others as you would in church.',
  'Keep prayer requests and personal news to yourself.',
  'No bullying, hate, sexual or violent content, spam, or selling outside the Help Bank.',
  'Report anything that worries you. The church team acts on it.',
];

/**
 * Asks a signed-in member to agree to the current terms of use before they
 * carry on, for example members who joined before there were terms. The same
 * step as in the app.
 */
export function TermsStep() {
  const { request, markTermsAccepted, logout } = useAuth();
  const [checked, setChecked] = useState(false);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  async function agree() {
    if (busy) return;
    if (!checked) {
      setMissing(true);
      return;
    }
    setBusy(true);
    try {
      await request('auth/terms', 'POST');
      markTermsAccepted();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="welcome-step">
      <header className="welcome-step-head">
        <p className="welcome-step-eyebrow">Before you carry on</p>
        <h1>Our community guidelines</h1>
        <p>So that everyone can share safely, please agree to the terms of use.</p>
      </header>

      <ul className="terms-step-rules">
        {RULES.map((rule) => (
          <li key={rule}>
            <span aria-hidden="true">
              <Check size={16} />
            </span>
            {rule}
          </li>
        ))}
      </ul>
      <p className="terms-step-note">
        Anything that breaks these rules is removed, and the account that posted it can be
        suspended.{' '}
        <Link className="link" to="/terms" target="_blank">
          Read the full terms
        </Link>
      </p>

      <label className="welcome-emails">
        <input
          type="checkbox"
          checked={checked}
          disabled={busy}
          aria-invalid={missing}
          aria-describedby={missing ? 'terms-step-error' : undefined}
          onChange={(event) => {
            setChecked(event.target.checked);
            if (event.target.checked) setMissing(false);
          }}
        />
        <span>
          <strong>I&rsquo;m 15 or older and I agree to the terms of use</strong>
          <small>
            Including the community guidelines. I have read the{' '}
            <Link className="link" to="/privacy" target="_blank">
              privacy policy
            </Link>
            .
          </small>
        </span>
      </label>
      {missing && (
        <p id="terms-step-error" className="terms-step-error" role="alert">
          Please agree to the terms of use to continue.
        </p>
      )}

      <footer className="welcome-step-actions">
        <button
          className="btn"
          type="button"
          disabled={busy}
          onClick={() => {
            void agree();
          }}
        >
          {busy ? 'Saving…' : 'Agree and continue'}
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          disabled={busy}
          onClick={() => {
            void logout();
          }}
        >
          Sign out
        </button>
      </footer>
      <p className="terms-step-note">
        Don&rsquo;t want to agree? You can{' '}
        <Link className="link" to="/portal/delete-account">
          delete your account
        </Link>{' '}
        instead.
      </p>
    </div>
  );
}
