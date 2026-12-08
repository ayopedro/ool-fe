import { Link, useSearchParams } from 'react-router-dom';
import { Loading } from '../../components/Loading';
import { useState } from 'react';
import { ArrowUpRight, Check, Copy, CreditCard, Landmark } from 'lucide-react';
import { useChurchSettings } from '../../settings/church';
import type { GivingAccount } from '../../settings/church';
import { useContent } from '../../content/ContentContext';
import { NewTabIndicator } from '../../components/NewTabIndicator';
import { PublicTestimonies } from '../../testimonies/pages/Testimonies';
import { GiveOnline } from '../../giving/components/GiveOnline';
import './ChurchPages.css';

export function Testimony() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Testimonies">
        <h1>Share your testimony.</h1>
        <p>Share what God has done in your life with the church.</p>
      </div>
      <section className="section connect-layout">
        <div>
          <h2>Tell us your story</h2>
          <p>
            We&apos;d love to hear what God has done in your life. Share your story through Oasis
            Connect.
          </p>
          <Link className="link" to="/portal/testimony">
            Share through Oasis Connect
          </Link>
        </div>
        <div className="connect-panel">
          <h3>Share your testimony</h3>
          <p>
            Create an account, then sign in and choose “Share a testimony” in Oasis Connect. The
            church reviews each story before it is published.
          </p>
          <Link className="btn" to="/signup">
            Create an account
          </Link>
          <Link className="link" to="/portal/testimony">
            Already have an account? Sign in to share
          </Link>
        </div>
      </section>
      <PublicTestimonies />
    </>
  );
}

/** Copies one bank detail, with a short confirmation. */
function CopyDetail({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="give-detail">
      <dt>{label}</dt>
      <dd>
        <span>{value}</span>
        <button
          type="button"
          aria-label={`Copy ${label.toLowerCase()}`}
          title="Copy"
          onClick={() => {
            void navigator.clipboard
              ?.writeText(value)
              .then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              })
              .catch(() => undefined);
          }}
        >
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          <span className="sr-only">{copied ? 'Copied' : ''}</span>
        </button>
      </dd>
    </div>
  );
}

/** The church's bank details, with this reason's reference when it has one. */
function BankDetails({
  account,
  reference,
}: {
  account: GivingAccount;
  reference?: string | null;
}) {
  const ref = reference || account.reference;
  return (
    <dl>
      <CopyDetail label="Account name" value={account.accountName} />
      {account.bank && (
        <div className="give-detail">
          <dt>Bank</dt>
          <dd>
            <span>{account.bank}</span>
          </dd>
        </div>
      )}
      {account.sortCode && <CopyDetail label="Sort code" value={account.sortCode} />}
      {account.accountNumber && <CopyDetail label="Account number" value={account.accountNumber} />}
      {ref && <CopyDetail label="Reference" value={ref} />}
    </dl>
  );
}

/**
 * Giving. On the public website it's a donation page; in Oasis Connect it's "Give offering",
 * with the offering chosen first.
 */
export function Give({ variant = 'public' }: { variant?: 'public' | 'portal' }) {
  const portal = variant === 'portal';
  const settings = useChurchSettings();
  const accounts = settings?.givingAccounts ?? [];
  const reasons = settings?.givingReasons ?? [];
  const [chosen, setChosen] = useState<number | null>(null);
  const offering = reasons.findIndex((item) => /offering/i.test(item.label));
  const reason =
    reasons[Math.min(chosen ?? (portal && offering >= 0 ? offering : 0), reasons.length - 1)];
  const primary = accounts[0];
  const online = settings?.onlineGiving === true;
  // With online giving on but no offering types set up yet, people can still give generally.
  const fallbackReason =
    online && !reasons.length
      ? {
          label: portal ? 'Offering' : 'Donation',
          description: null,
          url: null,
          reference: null,
        }
      : undefined;
  const current = reason ?? fallbackReason;
  const [params, setParams] = useSearchParams();
  const outcome = params.get('gift');
  const clearOutcome = () =>
    setParams(
      (next) => {
        next.delete('gift');
        return next;
      },
      { replace: true },
    );
  return (
    <>
      {portal ? (
        <div className="church-page-hero" data-eyebrow="Offering">
          <h1>Give your offering.</h1>
          <p>Bring your offering, tithe or thanksgiving from wherever you are this week.</p>
        </div>
      ) : (
        <div className="church-page-hero" data-eyebrow="Donate">
          <h1>Support our work.</h1>
          <p>Your donation helps Oasis of Life serve Southampton.</p>
        </div>
      )}
      <section className="section give-page">
        <div className="give-intro">
          <h2>{portal ? 'Giving as a church family' : 'Donate to Oasis of Life'}</h2>
          <p>
            {portal
              ? 'Thank you for honouring God with your giving. Choose what you’re giving for, then give online or by bank transfer with the reference shown.'
              : 'Thank you for supporting the church. Every gift helps us worship together, care for families in need and share the love of Jesus across Southampton.'}
          </p>
          <blockquote className="give-verse">
            “Each of you should give what you have decided in your heart to give, not reluctantly or
            under compulsion, for God loves a cheerful giver.” <cite>2 Corinthians 9:7</cite>
          </blockquote>
        </div>
        {outcome === 'thanks' ? (
          <div className="give-thanks" role="status">
            <h3>Thank you for your gift</h3>
            <p>
              Your payment went through. If you gave an email address, your receipt is on its way.
              God bless you.
            </p>
            <button className="btn btn-small btn-ghost" type="button" onClick={clearOutcome}>
              Give again
            </button>
          </div>
        ) : settings === null ? (
          <Loading>Loading giving details…</Loading>
        ) : !current && accounts.length === 0 ? (
          <div className="connect-panel">
            <h3>Giving details are coming soon</h3>
            <p>
              The church is setting up online giving. In the meantime, email us and we’ll help you
              give.
            </p>
            <a className="btn" href="mailto:info@rccgsouthampton.org?subject=Giving%20enquiry">
              Email about giving
            </a>
          </div>
        ) : (
          <div className="give-accounts">
            {outcome === 'cancelled' && (
              <p className="give-online-note" role="status">
                Your payment was cancelled and nothing was taken. You can try again below.
              </p>
            )}
            {current && (
              <div className="give-reasons">
                <h3 id="give-reason-label">
                  {!reasons.length
                    ? 'Give online'
                    : portal
                      ? 'Which offering are you giving?'
                      : 'What are you giving for?'}
                </h3>
                {reasons.length > 0 && (
                  <div
                    className="give-reason-chips"
                    role="radiogroup"
                    aria-labelledby="give-reason-label"
                  >
                    {reasons.map((item, index) => (
                      <button
                        key={`${item.label}-${index}`}
                        type="button"
                        role="radio"
                        aria-checked={item === reason}
                        onClick={() => setChosen(index)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
                {current.description && (
                  <p className="give-reason-description">{current.description}</p>
                )}
                {online && (
                  <GiveOnline
                    key={current.label}
                    reason={current.label}
                    returnPath={portal ? '/portal/give' : '/give'}
                  />
                )}
                {!online && current.url && (
                  <a
                    className="give-online-button"
                    href={current.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <CreditCard size={19} aria-hidden="true" />
                    Give {current.label.toLowerCase()} online
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                )}
                {!online && current.url && (
                  <p className="give-online-note">
                    Pay securely by card, Apple Pay, Google Pay or your bank. You choose the amount.
                  </p>
                )}
                {primary && (
                  <div className="give-transfer">
                    <h4>
                      <Landmark size={17} aria-hidden="true" />
                      {online || current.url ? 'Or give by bank transfer' : 'Give by bank transfer'}
                    </h4>
                    <BankDetails account={primary} reference={current.reference} />
                  </div>
                )}
              </div>
            )}
            {(current ? accounts.slice(1) : accounts).map((account, index) => (
              <article className="give-account" key={`${account.label}-${index}`}>
                <h3>
                  <Landmark size={18} aria-hidden="true" />
                  {account.label}
                </h3>
                <BankDetails account={account} />
                {account.note && <p className="give-note">{account.note}</p>}
              </article>
            ))}
            <p className="give-help">
              Questions about giving?{' '}
              <a className="link" href="mailto:info@rccgsouthampton.org?subject=Giving%20enquiry">
                Email the church
              </a>
              .
            </p>
          </div>
        )}
      </section>
    </>
  );
}

export function Resources() {
  const {
    content: { hymns, declarations },
  } = useContent();
  const [query, setQuery] = useState('');
  const search = query.trim().toLocaleLowerCase();
  const matchingHymns = hymns.filter((hymn) => hymn.title.toLocaleLowerCase().includes(search));
  const matchingDeclarations = declarations.filter((item) =>
    `${item.title} ${item.body}`.toLocaleLowerCase().includes(search),
  );
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Resources">
        <h1>Faith for every day.</h1>
        <p>Make space for worship and reflection wherever you are.</p>
      </div>
      <div className="section resource-search">
        <label>
          Search hymns and declarations
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title or word"
          />
        </label>
        <p className="muted small" role="status">
          {matchingHymns.length} hymns and {matchingDeclarations.length} declarations found
        </p>
      </div>
      <section className="section resource-grid">
        <div>
          <h2>Hymnal</h2>
          {matchingHymns.length ? (
            matchingHymns.map((hymn) => (
              <p className="resource-item" key={hymn.id}>
                <a className="link" href={hymn.url} target="_blank" rel="noopener noreferrer">
                  {hymn.title} <NewTabIndicator />
                </a>
              </p>
            ))
          ) : (
            <p>
              {hymns.length
                ? 'No hymns match your search.'
                : 'The church’s hymnal links will appear here once they are added.'}
            </p>
          )}
        </div>
        <div>
          <h2>Declarations</h2>
          {matchingDeclarations.length ? (
            matchingDeclarations.map((item) => (
              <article className="resource-item" key={item.id}>
                <h3>{item.title}</h3>
                <p className="resource-text">{item.body}</p>
              </article>
            ))
          ) : (
            <p>
              {declarations.length
                ? 'No declarations match your search.'
                : 'The church’s declarations will appear here once they are added.'}
            </p>
          )}
        </div>
      </section>
      <section className="section resource-end">
        <p>Looking for a community to grow with?</p>
        <Link className="link" to="/groups">
          Explore groups
        </Link>
      </section>
    </>
  );
}
