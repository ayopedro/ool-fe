import { usePortalPath } from '../../hooks/usePortalPath';
import { useState, type FormEvent } from 'react';
import { askForHelp } from '../api/help-bank';
import { errorMessage } from '../../lib/errors';
import { FormShell } from '../components/FormShell';
import { CheckCircle2, Lock, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ChurchPhoneLink } from '../../settings/components/ChurchPhone';
import './HelpBank.css';

export function HelpBankRequestForm() {
  const hb = usePortalPath();
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!title.trim() || !details.trim()) {
      setError('Please tell us what you need and a little more about it.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await askForHelp(title.trim(), details.trim());
      setSent(true);
    } catch (failure) {
      setError(errorMessage(failure, 'Your request could not be sent.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormShell
      title="Ask for help"
      intro="Whatever you&rsquo;re facing, you don&rsquo;t have to carry it alone."
    >
      {sent ? (
        <div className="help-form help-sent" role="status">
          <span aria-hidden="true">
            <CheckCircle2 size={30} />
          </span>
          <h2>Your request has been sent</h2>
          <p>The Help Bank team will be in touch. You can follow its progress in your activity.</p>
          <div className="help-form-actions">
            <Link className="btn" to={hb('/help-bank/activity')}>
              My activity
            </Link>
            <Link className="btn btn-ghost" to={hb('/help-bank')}>
              Back to the Help Bank
            </Link>
          </div>
        </div>
      ) : (
        <form
          className="help-form"
          onSubmit={(event) => {
            void submit(event);
          }}
          noValidate
        >
          <p className="help-private">
            <Lock size={16} aria-hidden="true" />
            Private. Only the Help Bank team and the pastor see requests. They never appear in the
            public listings.
          </p>
          <label>
            What do you need help with?
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
              placeholder="e.g. A lift to hospital appointments"
            />
          </label>
          <label>
            Tell us more
            <textarea
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              rows={6}
              maxLength={2000}
              required
              placeholder="When, where and anything else that would help us help you."
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="help-form-actions">
            <button className="btn" type="submit" disabled={busy}>
              {busy ? 'Sending…' : 'Send request'}
            </button>
          </div>
          <p className="prayer-hint help-call">
            <Phone size={14} aria-hidden="true" />
            Need to talk now? Call <ChurchPhoneLink line="care" className="link" />.
          </p>
        </form>
      )}
    </FormShell>
  );
}
