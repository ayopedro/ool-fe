import { updateSubscription } from '../../../common/newsletter/api/newsletter';
import { toast } from 'sonner';
import { useEmailLink } from '../../../common/lib/useEmailLink';
import { Link } from 'react-router-dom';

export function NewsletterTokenAction({ action }: { action: 'confirm' | 'unsubscribe' }) {
  const confirm = action === 'confirm';
  const link = useEmailLink((token) => updateSubscription(action, token), {
    invalid: 'This link is invalid or has expired. Please use a recent email or subscribe again.',
    failed: 'Something went wrong. Please try again.',
  });

  async function submit() {
    if (await link.run())
      toast.success(confirm ? 'Your subscription is confirmed.' : 'You have been unsubscribed.');
    else toast.error('The request could not be completed. Check the guidance below.');
  }

  return (
    <div className="newsletter-page page-top">
      <Link className="link" to="/newsletter">
        ← Newsletter
      </Link>
      <h1>{confirm ? 'Confirm your subscription' : 'Unsubscribe from the newsletter'}</h1>
      {link.result ? (
        <p className="newsletter-intro" role="status">
          {confirm
            ? 'Your subscription is confirmed. Thank you for joining us.'
            : 'You have been unsubscribed from the newsletter.'}
        </p>
      ) : link.token ? (
        <>
          <p className="newsletter-intro">
            {confirm
              ? 'Choose confirm to receive the Oasis of Life newsletter.'
              : 'Choose unsubscribe to stop receiving the Oasis of Life newsletter.'}
          </p>
          {link.error && (
            <p className="error newsletter-feedback" role="alert">
              {link.error}
            </p>
          )}
          <button
            className="btn newsletter-action"
            type="button"
            onClick={() => {
              void submit();
            }}
            disabled={link.busy}
          >
            {link.busy ? 'Please wait…' : confirm ? 'Confirm subscription' : 'Unsubscribe'}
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
