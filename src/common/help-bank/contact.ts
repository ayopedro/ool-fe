/**
 * Getting in touch about an offer: the person sharing it chooses WhatsApp or email, and only
 * people who have shown interest see it. Everything else happens between them, offline.
 */

export type OfferContact = {
  method: 'EMAIL' | 'WHATSAPP';
  /** Digits with the country code, for wa.me. */
  whatsapp: string | null;
  email: string | null;
};

/**
 * A WhatsApp number as digits with the country code, or null when it isn't one. Matches the API:
 * "+44 7700 900123", "0044…" and "447700900123" are fine; a local "07700…" isn't.
 */
export function whatsappDigits(raw: string | null | undefined): string | null {
  const compact = (raw ?? '').trim().replace(/[\s().-]/g, '');
  if (!compact) return null;
  let digits: string;
  if (compact.startsWith('+')) digits = compact.slice(1);
  else if (compact.startsWith('00')) digits = compact.slice(2);
  else if (compact.startsWith('0')) return null;
  else digits = compact;
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

/** The link to one offer, to send along with a message about it. */
export function offerLink(id: string, origin: string) {
  return `${origin}/portal/help-bank?offer=${encodeURIComponent(id)}`;
}

/** The opening message, filled in for them to send or change. */
export function interestMessage(sharedBy: string | null, title: string, link: string) {
  return `Hi${sharedBy ? ` ${sharedBy}` : ''}, I’m interested in “${title}” on the Oasis of Life Help Bank: ${link}`;
}

/** Where the contact button goes: WhatsApp with the message filled in, or an email draft. */
export function contactHref(
  contact: OfferContact,
  offer: { id: string; title: string; sharedBy: string | null },
  origin: string,
) {
  const message = interestMessage(offer.sharedBy, offer.title, offerLink(offer.id, origin));
  if (contact.method === 'WHATSAPP' && contact.whatsapp)
    return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`;
  return `mailto:${contact.email ?? ''}?subject=${encodeURIComponent(`Help Bank: ${offer.title}`)}&body=${encodeURIComponent(message)}`;
}
