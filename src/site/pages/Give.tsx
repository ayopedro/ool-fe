import { useChurchSettings } from '../../settings/church';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loading } from '../../components/Loading';
import { GiveOnline } from '../../giving/components/GiveOnline';
import { CreditCard, ArrowUpRight, Landmark } from 'lucide-react';
import { BankDetails } from '../components/BankDetails';
import './ChurchPages.css';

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
              The church is setting up online giving. In the meantime, email us and we&rsquo;ll help
              you give.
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
