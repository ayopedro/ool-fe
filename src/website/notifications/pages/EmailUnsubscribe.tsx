import { Link } from 'react-router-dom';
import { unsubscribeFromEmail } from '../../../common/notifications/api/emails';
import { useEmailLink } from '../../../common/lib/useEmailLink';
import '../../../common/newsletter/pages/Newsletter.css';

const NAMES = { summary: 'the weekly summary', reminders: 'event reminder emails' } as const;

/** Turns off one kind of member email from the link at the bottom of it, without signing in. */
export function EmailUnsubscribe() {
  const link = useEmailLink(async (token) => (await unsubscribeFromEmail(token)).unsubscribed, {
    invalid:
      'This link doesn’t work. Use the link in a recent email, or change your email settings in your profile.',
    failed: 'That didn’t work. Please try again.',
  });
  const done = link.result?.value;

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
      ) : link.token ? (
        <>
          <p className="newsletter-intro">
            Stop getting this kind of email from Oasis of Life? Other emails, like sign-in codes,
            aren&apos;t affected.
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
              void link.run();
            }}
            disabled={link.busy}
          >
            {link.busy ? 'Please wait…' : 'Unsubscribe'}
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
