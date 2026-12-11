import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../../../common/auth/api/auth';
import { unsubscribeFromEmail } from '../../../common/notifications/api/emails';
import { errorMessage } from '../../../common/lib/errors';
import '../../../common/newsletter/pages/Newsletter.css';

const NAMES = { summary: 'the weekly summary', reminders: 'event reminder emails' } as const;

/** Turns off one kind of member email from the link at the bottom of it, without signing in. */
export function EmailUnsubscribe() {
  // Read once, then take the token out of the address bar so it isn't shared by accident.
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token'));
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<keyof typeof NAMES | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('token')) {
      url.searchParams.delete('token');
      window.history.replaceState(
        window.history.state,
        '',
        `${url.pathname}${url.search}${url.hash}`,
      );
    }
  }, []);

  async function submit() {
    if (!token || busy) return;
    setBusy(true);
    setError(null);
    try {
      setDone((await unsubscribeFromEmail(token)).unsubscribed);
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 400
          ? 'This link doesn’t work. Use the link in a recent email, or change your email settings in your profile.'
          : errorMessage(failure, 'That didn’t work. Please try again.'),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="newsletter-page page-top">
      <h1>Unsubscribe</h1>
      {done ? (
        <>
          <p className="newsletter-intro" role="status">
            You won&apos;t get {NAMES[done]} any more.
          </p>
          <p className="newsletter-intro">
            Changed your mind? Turn it back on in{' '}
            <Link className="link" to="/portal/profile">
              your profile
            </Link>
            , under Notifications.
          </p>
        </>
      ) : token ? (
        <>
          <p className="newsletter-intro">
            Stop getting this kind of email from Oasis of Life? Other emails, like sign-in codes,
            aren&apos;t affected.
          </p>
          {error && (
            <p className="error newsletter-feedback" role="alert">
              {error}
            </p>
          )}
          <button
            className="btn newsletter-action"
            type="button"
            onClick={() => {
              void submit();
            }}
            disabled={busy}
          >
            {busy ? 'Please wait…' : 'Unsubscribe'}
          </button>
        </>
      ) : (
        <p className="newsletter-intro" role="alert">
          This link is missing part of it. Open the link in your email, or change your email
          settings in{' '}
          <Link className="link" to="/portal/profile">
            your profile
          </Link>
          .
        </p>
      )}
    </div>
  );
}
