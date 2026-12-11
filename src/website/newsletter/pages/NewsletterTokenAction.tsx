import { useState, useEffect } from 'react';
import { updateSubscription } from '../../../common/newsletter/api/newsletter';
import { toast } from 'sonner';
import { ApiError } from '../../../common/auth/api/auth';
import { messageFor } from '../../../common/newsletter/messages';
import { Link } from 'react-router-dom';

export function NewsletterTokenAction({ action }: { action: 'confirm' | 'unsubscribe' }) {
  const [token, setToken] = useState(() =>
    new URLSearchParams(window.location.search).get('token'),
  );
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = action === 'confirm';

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
      await updateSubscription(action, token);
      setToken(null);
      setDone(true);
      toast.success(confirm ? 'Your subscription is confirmed.' : 'You have been unsubscribed.');
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 400
          ? 'This link is invalid or has expired. Please use a recent email or subscribe again.'
          : messageFor(failure),
      );
      toast.error('The request could not be completed. Check the guidance below.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="newsletter-page page-top">
      <Link className="link" to="/newsletter">
        ← Newsletter
      </Link>
      <h1>{confirm ? 'Confirm your subscription' : 'Unsubscribe from the newsletter'}</h1>
      {done ? (
        <p className="newsletter-intro" role="status">
          {confirm
            ? 'Your subscription is confirmed. Thank you for joining us.'
            : 'You have been unsubscribed from the newsletter.'}
        </p>
      ) : token ? (
        <>
          <p className="newsletter-intro">
            {confirm
              ? 'Choose confirm to receive the Oasis of Life newsletter.'
              : 'Choose unsubscribe to stop receiving the Oasis of Life newsletter.'}
          </p>
          {error && (
            <p className="error newsletter-feedback" role="alert">
              {error}
            </p>
          )}
          <button className="btn newsletter-action" type="button" onClick={submit} disabled={busy}>
            {busy ? 'Please wait…' : confirm ? 'Confirm subscription' : 'Unsubscribe'}
          </button>
        </>
      ) : (
        <p className="newsletter-intro" role="alert">
          This link is missing its token. Open the link in your email, or{' '}
          <Link className="link" to="/newsletter">
            subscribe again
          </Link>
          .
        </p>
      )}
    </div>
  );
}
