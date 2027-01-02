import { Lock, Mail, MessageCircle } from 'lucide-react';
import type { OfferFields } from '../api/types';

/**
 * How interested people get in touch: WhatsApp (their number, with a message filled in) or the
 * account email. Either is shown only to people who show interest in this offer.
 */
export function OfferContactFields({
  values,
  set,
}: {
  values: OfferFields;
  set: <K extends keyof OfferFields>(key: K, value: OfferFields[K]) => void;
}) {
  const whatsapp = values.contactMethod === 'WHATSAPP';
  return (
    <fieldset className="help-contact-fields">
      <legend>How should interested people reach you?</legend>
      <div className="help-contact-options">
        <label>
          <input
            type="radio"
            name="contactMethod"
            checked={whatsapp}
            onChange={() => set('contactMethod', 'WHATSAPP')}
          />
          <MessageCircle size={20} aria-hidden="true" />
          WhatsApp
        </label>
        <label>
          <input
            type="radio"
            name="contactMethod"
            checked={!whatsapp}
            onChange={() => set('contactMethod', 'EMAIL')}
          />
          <Mail size={20} aria-hidden="true" />
          Email
        </label>
      </div>
      {whatsapp ? (
        <label>
          WhatsApp number
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={values.whatsappNumber ?? ''}
            onChange={(event) => set('whatsappNumber', event.target.value)}
            maxLength={32}
            placeholder="+44 7700 900123"
            required
          />
          <span className="prayer-hint">
            Include the country code. They&rsquo;ll get a WhatsApp message ready to send, with a
            link to this offer.
          </span>
        </label>
      ) : (
        <p className="prayer-hint">They&rsquo;ll be able to email you at your account email.</p>
      )}
      <p className="help-handovers-private">
        <Lock size={16} aria-hidden="true" />
        Only people who show interest in this offer will see it.
      </p>
    </fieldset>
  );
}
