import { Mail, MessageCircle } from 'lucide-react';
import type { Offer } from '../api/types';
import { contactHref, type OfferContact } from '../contact';

/** Message the person sharing an offer, once you've shown interest: WhatsApp or email. */
export function OfferContactLink({
  offer,
}: {
  offer: Pick<Offer, 'id' | 'title' | 'sharedBy'> & { contact: OfferContact | null };
}) {
  const { contact } = offer;
  if (!contact) return null;
  const whatsapp = contact.method === 'WHATSAPP' && Boolean(contact.whatsapp);
  const name = offer.sharedBy ?? 'them';
  return (
    <a
      className="help-offer-contact"
      href={contactHref(contact, offer, window.location.origin)}
      target={whatsapp ? '_blank' : undefined}
      rel={whatsapp ? 'noopener noreferrer' : undefined}
    >
      {whatsapp ? (
        <MessageCircle size={16} aria-hidden="true" />
      ) : (
        <Mail size={16} aria-hidden="true" />
      )}
      {whatsapp ? `Message ${name} on WhatsApp` : `Email ${name}`}
    </a>
  );
}
