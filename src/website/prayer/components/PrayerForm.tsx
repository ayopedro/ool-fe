import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { errorMessage } from '../../../common/lib/errors';
import { submitPrayerRequest } from '../../../common/prayer/api/prayer';

const MAX_LENGTH = 2000;

export function PrayerForm({
  profileName,
  onSent: setSent,
}: {
  profileName: string | null;
  onSent: (sent: true) => void;
}) {
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const text = message.trim();
    if (!text) {
      setError('Please tell us what we can pray about.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await submitPrayerRequest(
        profileName
          ? { message: text, isAnonymous: anonymous, website: website || undefined }
          : {
              message: text,
              name: name.trim() || undefined,
              email: email.trim() || undefined,
              isAnonymous: anonymous,
              website: website || undefined,
            },
      );
      setSent(true);
      setMessage('');
      setName('');
      setEmail('');
      setAnonymous(false);
    } catch (failure) {
      setError(errorMessage(failure, 'Your prayer request could not be sent. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="prayer-form"
      onSubmit={(event) => {
        void submit(event);
      }}
      noValidate
    >
      <label>
        Your prayer request
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={6}
          maxLength={MAX_LENGTH}
          required
          placeholder="Tell us how we can pray for you…"
          aria-describedby="prayer-count"
          aria-invalid={Boolean(error && !message.trim())}
        />
        <span id="prayer-count" className="prayer-hint">
          {message.length}/{MAX_LENGTH}
        </span>
      </label>
      {profileName ? (
        <p className="prayer-signed-in">
          Sharing as <strong>{anonymous ? 'Anonymous' : profileName}</strong>.{' '}
          {anonymous
            ? 'Your name and contact details stay hidden from the Intercessors.'
            : 'Any member of the Intercessors team can reach you through your account if they need to follow up.'}
        </p>
      ) : (
        <div className="prayer-fields">
          <label>
            <span>
              Name <span className="prayer-optional">Optional</span>
            </span>
            <input
              placeholder="e.g. Mary Hart"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
              autoComplete="name"
            />
          </label>
          <label>
            <span>
              Email <span className="prayer-optional">Optional</span>
            </span>
            <input
              placeholder="you@example.com"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={320}
              autoComplete="email"
              aria-describedby="prayer-email-hint"
            />
            <span id="prayer-email-hint" className="prayer-hint">
              Only the Intercessors team sees this, so they can follow up. It stays hidden if you
              share anonymously.
            </span>
          </label>
        </div>
      )}
      <label className="prayer-switch">
        <input
          type="checkbox"
          role="switch"
          checked={anonymous}
          onChange={(event) => setAnonymous(event.target.checked)}
        />
        <span className="prayer-switch-track" aria-hidden="true" />
        <span>
          <strong>Share anonymously</strong>
          <small>Your name won&rsquo;t be shown to the Intercessors.</small>
        </span>
      </label>
      <label className="prayer-trap" aria-hidden="true">
        Website
        <input
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="btn" type="submit" disabled={busy}>
        <Send size={16} aria-hidden="true" />
        {busy ? 'Sending…' : 'Send prayer request'}
      </button>
      <p className="prayer-hint">
        Please don&rsquo;t share anything that could put you or someone else at risk. If
        you&rsquo;re in danger, contact emergency services. Members can also{' '}
        <Link className="link" to="/portal/testimony">
          share a testimony
        </Link>{' '}
        when prayers are answered.
      </p>
    </form>
  );
}
