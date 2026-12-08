import { useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { CreditCard, Lock } from 'lucide-react';
import { optionalAuthRequest } from '../auth/session';
import { useAuth } from '../auth/useAuth';

const PRESETS = [10, 20, 50, 100];

/** Turns "12.50" or "£12" into pence, or null when it isn't a usable amount (£1 to £10,000). */
export function toPence(value: string) {
  const cleaned = value.replace(/[£,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const pence = Math.round(Number(cleaned) * 100);
  return pence >= 100 && pence <= 1_000_000 ? pence : null;
}

/**
 * Online giving through the church's payment gateway (Stripe Checkout). People choose an
 * amount here and pay on the gateway's secure page by card, Apple Pay or Google Pay.
 */
export function GiveOnline({
  reason,
  returnPath,
}: {
  reason: string;
  returnPath: '/give' | '/portal/give';
}) {
  const { user } = useAuth();
  const [preset, setPreset] = useState<number | null>(20);
  const [custom, setCustom] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const pence = preset ? preset * 100 : toPence(custom);
  const amountLabel = pence
    ? new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency: 'GBP',
        minimumFractionDigits: pence % 100 ? 2 : 0,
      }).format(pence / 100)
    : '';

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!pence) {
      toast.error('Enter an amount between £1 and £10,000.');
      return;
    }
    setBusy(true);
    try {
      const { url } = await optionalAuthRequest<{ url: string }>('giving/checkout', 'POST', {
        reason,
        amount: pence,
        returnPath,
        name: user ? undefined : name.trim() || undefined,
        email: user ? user.email : email.trim() || undefined,
      });
      if (!url.startsWith('https://'))
        throw new Error('The payment page could not be opened. Please try again.');
      window.location.assign(url);
    } catch (failure) {
      toast.error(
        failure instanceof Error
          ? failure.message
          : 'The payment page could not be opened. Please try again.',
      );
      setBusy(false);
    }
  }

  return (
    <form
      className="give-form"
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      <fieldset>
        <legend>How much would you like to give?</legend>
        <div className="give-amounts">
          {PRESETS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={preset === value}
              onClick={() => {
                setPreset(value);
                setCustom('');
              }}
            >
              £{value}
            </button>
          ))}
          <label className={`give-amount-custom${preset === null ? ' is-active' : ''}`}>
            <span aria-hidden="true">£</span>
            <input
              inputMode="decimal"
              placeholder="Other"
              aria-label="Other amount in pounds"
              value={custom}
              maxLength={9}
              onFocus={() => setPreset(null)}
              onChange={(event) => {
                setPreset(null);
                setCustom(event.target.value);
              }}
            />
          </label>
        </div>
      </fieldset>
      {!user && (
        <div className="give-online-details">
          <label>
            Your name <span>Optional</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
              autoComplete="name"
            />
          </label>
          <label>
            Email for your receipt <span>Optional</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={320}
              autoComplete="email"
            />
          </label>
        </div>
      )}
      <button className="give-online-button" type="submit" disabled={busy || !pence}>
        <CreditCard size={19} aria-hidden="true" />
        {busy
          ? 'Opening secure payment…'
          : pence
            ? `Give ${amountLabel} securely`
            : 'Enter an amount'}
      </button>
      <p className="give-online-note">
        <Lock size={13} aria-hidden="true" /> Secure payment by card, Apple Pay or Google Pay. Card
        details never touch our website.
      </p>
    </form>
  );
}
