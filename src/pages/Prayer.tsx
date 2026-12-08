import { useContext, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, HandHeart, Lock, Phone, Send, Users } from 'lucide-react';
import { submitPrayerRequest } from '../prayer/api';
import { AuthContext } from '../auth/useAuth';
import { telHref, useChurchPhone } from '../settings/church';
import './ChurchPages.css';
import './Prayer.css';

const MAX_LENGTH = 2000;

export function PrayerRequest() {
  const user = useContext(AuthContext)?.user ?? null;
  const profileName = user?.profile
    ? `${user.profile.firstName} ${user.profile.lastName}`.trim()
    : null;
  const phone = useChurchPhone('prayer');
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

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
          ? {
              message: text,
              isAnonymous: anonymous,
              website: website || undefined,
            }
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
      setError(
        failure instanceof Error
          ? failure.message
          : 'Your prayer request could not be sent. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="church-page-hero" data-eyebrow="Prayer">
        <h1>How can we pray with you?</h1>
        <p>We would love to stand with you in prayer.</p>
      </div>
      <section className="section prayer-layout">
        <div className="prayer-intro">
          <h2>Share a prayer request</h2>
          <p>
            {profileName ? 'Your' : 'You don’t need an account. Your'} request goes to our
            Intercessors, a team who pray faithfully for every need shared with the church.
          </p>
          <ul className="prayer-assurances">
            <li>
              <span aria-hidden="true">
                <Users size={18} />
              </span>
              <div>
                <strong>Seen only by our Intercessors</strong>Requests are never shown publicly on
                the website.
              </div>
            </li>
            <li>
              <span aria-hidden="true">
                <Lock size={18} />
              </span>
              <div>
                <strong>Share as much or as little as you like</strong>Your name and email are
                optional, and you can stay anonymous.
              </div>
            </li>
            <li>
              <span aria-hidden="true">
                <HandHeart size={18} />
              </span>
              <div>
                <strong>Prayed for by name or need</strong>Intercessors mark each request as they
                pray for it.
              </div>
            </li>
          </ul>
          <p className="prayer-call">
            <Phone size={16} aria-hidden="true" />
            Prefer to talk? Call{' '}
            <a className="link" href={telHref(phone)}>
              {phone}
            </a>
            .
          </p>
        </div>

        <div className="prayer-card">
          {sent ? (
            <div className="prayer-sent" role="status">
              <span aria-hidden="true">
                <CheckCircle2 size={30} />
              </span>
              <h3>Thank you. We’re praying with you.</h3>
              <p>Your request has been shared with our Intercessors.</p>
              <p className="prayer-verse">
                “Cast all your anxiety on him because he cares for you.” <cite>1 Peter 5:7</cite>
              </p>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                onClick={() => setSent(false)}
              >
                Share another request
              </button>
            </div>
          ) : (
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
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      maxLength={320}
                      autoComplete="email"
                      aria-describedby="prayer-email-hint"
                    />
                    <span id="prayer-email-hint" className="prayer-hint">
                      Only the Intercessors team sees this, so they can follow up. It stays hidden
                      if you share anonymously.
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
                  <small>Your name won’t be shown to the Intercessors.</small>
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
                <Send size={17} aria-hidden="true" />
                {busy ? 'Sending…' : 'Send prayer request'}
              </button>
              <p className="prayer-hint">
                Please don’t share anything that could put you or someone else at risk. If you’re in
                danger, contact emergency services. Members can also{' '}
                <Link className="link" to="/portal/testimony">
                  share a testimony
                </Link>{' '}
                when prayers are answered.
              </p>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
