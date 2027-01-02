import { useContext, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Coffee, HeartHandshake, Smartphone, Users } from 'lucide-react';
import { AuthContext } from '../../common/auth/useAuth';
import { submitNewcomer } from '../../common/newcomers/api/newcomers';
import type { NewcomerDetails } from '../../common/newcomers/api/newcomers';
import { NewcomerFields } from '../../common/newcomers/components/NewcomerFields';
import { cleanNewcomer, newcomerProblem } from '../../common/newcomers/form';
import { errorMessage } from '../../common/lib/errors';
import '../../common/site/pages/ChurchPages.css';
import '../../common/site/pages/NewHere.css';

/** "I'm new here": details for the welcome and follow-up team, with an optional account. */
export function NewHere() {
  const user = useContext(AuthContext)?.user ?? null;
  const empty: NewcomerDetails = {
    firstName: user?.profile?.firstName ?? '',
    lastName: user?.profile?.lastName ?? '',
    email: user?.email ?? '',
    phone: '',
    interests: [],
    wantsVisit: false,
    createAccount: false,
  };
  const [form, setForm] = useState<NewcomerDetails>(empty);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<{ account?: 'invited' | 'existing' | null } | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const problem =
      newcomerProblem(form) ??
      (consent ? null : 'Please tick the box so we can keep your details and follow up.');
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await submitNewcomer({
        ...cleanNewcomer(form),
        consent,
        ...(website ? { website } : {}),
      });
      setSent({ account: result.account });
    } catch (failure) {
      setError(errorMessage(failure, 'Your details could not be sent. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="church-page-hero">
        <h1>We&rsquo;re so glad you came.</h1>
        <p>Tell us a little about yourself and our welcome team will help you settle in.</p>
      </div>
      <section className="section newcomer-layout">
        <div className="newcomer-intro">
          <h2>Welcome to the family</h2>
          <p>
            Whether this was your first Sunday or you&rsquo;ve been coming for a while, we&rsquo;d
            love to get to know you.
          </p>
          <ul className="newcomer-promises">
            <li>
              <span aria-hidden="true">
                <Coffee size={20} />
              </span>
              <div>
                <strong>A friendly hello</strong>Someone from our welcome team will get in touch, by
                your choice of call, message or visit.
              </div>
            </li>
            <li>
              <span aria-hidden="true">
                <Users size={20} />
              </span>
              <div>
                <strong>Find your place</strong>We&rsquo;ll help you find a group, a house
                fellowship near you or a team to serve in.
              </div>
            </li>
            <li>
              <span aria-hidden="true">
                <HeartHandshake size={20} />
              </span>
              <div>
                <strong>Prayer and care</strong>Share anything you&rsquo;d like us to pray about. It
                stays with our pastoral team.
              </div>
            </li>
            <li>
              <span aria-hidden="true">
                <Smartphone size={20} />
              </span>
              <div>
                <strong>Stay connected</strong>Join{' '}
                <Link className="link" to="/connect">
                  Oasis Connect
                </Link>
                , our members&rsquo; space, to keep up with church life through the week.
              </div>
            </li>
          </ul>
        </div>
        <div className="newcomer-card">
          {sent ? (
            <div className="newcomer-sent" role="status">
              <span aria-hidden="true">
                <CheckCircle2 size={24} />
              </span>
              <h3>
                Thank you
                {form.firstName.trim() ? `, ${form.firstName.trim()}` : ''}!
              </h3>
              <p>Our welcome team has your details and will be in touch soon.</p>
              {sent.account === 'invited' && (
                <p className="newcomer-account-note">
                  We&rsquo;ve emailed you a link to choose a password and finish your Oasis Connect
                  profile. Check your inbox (and spam folder).
                </p>
              )}
              {sent.account === 'existing' && (
                <p className="newcomer-account-note">
                  You already have an account with this email.{' '}
                  <Link className="link" to="/login">
                    Sign in
                  </Link>{' '}
                  or{' '}
                  <Link className="link" to="/forgot-password">
                    reset your password
                  </Link>
                  .
                </p>
              )}
              <Link className="btn btn-ghost btn-small" to="/visit">
                Plan your next visit
              </Link>
            </div>
          ) : (
            <form
              className="newcomer-form"
              onSubmit={(event) => {
                void submit(event);
              }}
              noValidate
            >
              <NewcomerFields value={form} onChange={setForm} />
              <label className="newcomer-check is-consent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                />
                <span>
                  <strong>Keep my details so the church can follow up</strong>
                  <small>
                    Only our welcome and pastoral teams see them, as our{' '}
                    <Link className="link" to="/privacy" target="_blank">
                      privacy policy
                    </Link>{' '}
                    explains. If you give an email address, we&rsquo;ll send you a thank-you on
                    Sunday evening. Ask us any time to remove your details.
                  </small>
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
                {busy ? 'Sending…' : 'Send my details'}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
